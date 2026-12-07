
/* ================= the witch, the Great ballista, the drum's note =================
   the witch tower's key is 'loom'. One figure, hexWitch, on every level; the Broom witch flies (WITCH_FLY, drawn in the top layer).
   The orb, beam and cloud grow with the hex (q.charge, 0 to 8). The B form is the Great ballista (ballistaArt).
   D = the hollowed world (bone, rag, blood). Origin as TOWER_ART: base centre, y up is negative */

/* the witch herself (origin = her feet, facing right). ch is the hex's step, cast 0..1 the push of a cast. The staff's tip is at (11,-58) */
function hexWitch(c,ch,cast,t,D){const sw=Math.sin(t*2.1)*1.6,cw=Math.sin(t*3.1)*1.4,col=hexCol(ch),skin=D?ROT:'#a9cf8e',robe=D?RAG:'#5a2f78',hat=D?'#1c1820':'#2e2140';
  /* the cape behind */
  c.beginPath();c.moveTo(-5,-34);c.quadraticCurveTo(-15-cw,-18,-13-cw*1.6,0);c.lineTo(-3,0);c.closePath();fs(c,D?'#2a2228':'#2b1f3a');
  /* the staff, behind the near arm: knotted wood (a long bone in the dark), and the orb */
  line(c,8,2,11,-52,OUT,4.4);line(c,8,2,11,-52,D?BONE2:'#6b4a2a',2.4);for(const y of[-14,-30,-44])ell(c,8+(-y/52)*3,y,1.8,1.4),fs(c,D?BONE:'#5a3a1c',OUT,.8);
  c.strokeStyle=OUT;c.lineWidth=2.6;c.beginPath();c.moveTo(11,-52);c.quadraticCurveTo(15,-56,13,-61);c.moveTo(11,-52);c.quadraticCurveTo(7,-57,9,-62);c.stroke();
  c.strokeStyle=D?BONE2:'#6b4a2a';c.lineWidth=1.2;c.stroke();
  const orb=3.4+ch*.32+cast*1.2;glow(c,11,-58,10+ch*2.2+cast*8,col,.7+.03*ch);if(D){drawSkull(c,11,-58,.42+ch*.02);c.fillStyle=`rgba(${col},.9)`;ell(c,9.6,-58.4,1,1.1);c.fill();ell(c,12.4,-58.4,1,1.1);c.fill()}
  else{ell(c,11,-58,orb,orb);fs(c,`rgb(${col})`,OUT,1.2);c.fillStyle='rgba(255,255,255,.75)';ell(c,11-orb*.35,-58-orb*.35,orb*.32,orb*.32);c.fill()}
  /* the robe, a hem, the sash */
  c.beginPath();c.moveTo(-6,-34);c.lineTo(6,-34);c.quadraticCurveTo(9,-16,11+cw*.4,0);c.quadraticCurveTo(5,2.5,0,0);c.quadraticCurveTo(-5,2.5,-11+cw*.6,0);c.quadraticCurveTo(-9,-16,-6,-34);c.closePath();fs(c,robe);
  c.beginPath();c.moveTo(1,-34);c.lineTo(6,-34);c.quadraticCurveTo(9,-16,11+cw*.4,0);c.quadraticCurveTo(5,2.5,1,0);c.closePath();c.fillStyle='rgba(20,0,30,.25)';c.fill();
  if(D){c.strokeStyle=OUT;c.lineWidth=1.2;c.beginPath();for(let x=-10;x<10;x+=4){c.moveTo(x,0);c.lineTo(x+2,-4);c.lineTo(x+4,0)}c.stroke();drip(c,-4,-20,5,1.1)}
  else{c.strokeStyle='#7fe06a';c.lineWidth=1.4;c.beginPath();c.moveTo(-10.6+cw*.6,-1.5);c.quadraticCurveTo(0,1,10.6+cw*.4,-1.5);c.stroke()}
  rr(c,-6.5,-24,13,3,1.2);fs(c,D?'#3a2a1c':'#3fae6a',OUT,1);ell(c,-2,-21,1.8,2.6);fs(c,D?BONE:'#e2b84d',OUT,.8);
  /* the far arm, a mote in its hand */
  line(c,-5,-31,-10,-22,OUT,4.6);line(c,-5,-31,-10,-22,robe,2.8);ell(c,-10.5,-21,2.2,2.2);fs(c,skin,OUT,1);glow(c,-11,-21,5+ch,col,.4);
  /* the head: green skin, a hooked nose, straggling hair */
  c.strokeStyle=D?BONE2:'#4a4a52';c.lineWidth=1.6;c.beginPath();for(const q of[[-4,-6],[-2,-9],[-6,-3]]){c.moveTo(q[0],-42);c.quadraticCurveTo(q[0]-3+cw*.5,-36,q[0]+q[1]*.3+cw*.6,-31)}c.stroke();
  ell(c,1,-39,5,5.4);fs(c,skin,OUT,1.4);poly(c,[5,-41,10.5,-37.6,5.4,-36.4]);fs(c,skin,OUT,1.1);ell(c,8.6,-37.2,.8,.8);c.fillStyle=OUT;c.fill();
  if(D){c.fillStyle='#1b0b0e';ell(c,1,-40,1.3,1.4);c.fill();zeye(c,3.6,-40,.8)}else{c.fillStyle='#1b1020';ell(c,3.6,-40.2,.9,1.1);c.fill();line(c,2.4,-36.4,5,-36.2,'#6a3a3a',1)}
  /* the hat: a wide brim and a cone that bends back and nods */
  ell(c,0,-44,11.5,3.1);fs(c,hat,OUT,1.5);c.beginPath();c.moveTo(-6.2,-45);c.quadraticCurveTo(-2,-57,-9+sw,-70);c.quadraticCurveTo(2,-60,6.5,-45);c.closePath();fs(c,hat,OUT,1.5);
  line(c,-5.8,-47.4,5.9,-47.4,D?'#9c0f14':'#7fe06a',2.2);rr(c,-1.6,-49,3.2,3.4,.6);fs(c,D?BONE:'#e2b84d',OUT,.7);
  /* the near arm on the staff, pushed out a little when she casts */
  line(c,4,-31,9+cast*1.5,-35,OUT,4.6);line(c,4,-31,9+cast*1.5,-35,robe,2.8);ell(c,9.6+cast*1.5,-35.5,2.3,2.3);fs(c,skin,OUT,1)}

/* the Broom witch in flight (origin = middle of the broom, facing right). o.sp = speed 0..1, o.th = throw (0 rest, swing back, 1 when the bottle has gone).
   Cape, skirt and hair stream back more with speed. D: the Night hag (spine stick, rib straw, rags, skull, bats) */
const WTHROW=[[21,-11],[-5,-33],[25,-22],[22,-38]];
function witchHand(th,br){const e=u=>u*u*(3-2*u),a=WTHROW;if(th<=0){const u=e(clamp((br||0)*1.6,0,1));return[lerp(a[0][0],a[3][0],u),lerp(a[0][1],a[3][1],u)]}if(th<.35){const u=e(th/.35);return[lerp(a[3][0],a[1][0],u),lerp(a[3][1],a[1][1],u)]}const u=e(Math.min(1,(th-.35)/.4));return[lerp(a[1][0],a[2][0],u),lerp(a[1][1],a[2][1],u)]}
function flyWitch(c,t,ch,o,D){o=o||{};const sp=o.sp==null?.35:o.sp,th=o.th||0,br=o.br||0,col=hexCol(ch),A=.55+sp*1.1,wv=(i,k,f)=>Math.sin(t*(f||9+sp*6)-i*k);
  const robe=D?RAG:'#5a2f78',robe2=D?RAG2:'#43215c',skin=D?ROT:'#a9cf8e',hat=D?'#1c1820':'#2e2140',stock=D?ROT2:'#3a2a3e',stick=D?BONE:'#7a4a22';
  const curve=(P,close)=>{c.moveTo(P[0][0],P[0][1]);for(let i=1;i<P.length-1;i++)c.quadraticCurveTo(P[i][0],P[i][1],(P[i][0]+P[i+1][0])/2,(P[i][1]+P[i+1][1])/2);c.lineTo(P[P.length-1][0],P[P.length-1][1])};
  /* motes falling off the straw */
  for(let i=0;i<5;i++){const u=(t*1.4+i/5)%1;c.fillStyle=`rgba(${col},${.6*(1-u)})`;ell(c,-52-u*26,4+Math.sin(t*3+i*2)*4+u*5,1.9*(1-u)+.5,1.9*(1-u)+.5);c.fill()}
  /* the straw (a fan of ribs in the dark), bound to the stick */
  const f=i=>wv(i,.7,14)*(1+sp*2.2);
  if(D){for(let i=0;i<6;i++){const g=-.55+i*.22;c.beginPath();c.moveTo(-27,3);c.quadraticCurveTo(-38,3+Math.sin(g)*10,-27-Math.cos(g)*24,3+Math.sin(g)*15+f(i)*.6);c.strokeStyle=OUT;c.lineWidth=3;c.stroke();c.strokeStyle=BONE2;c.lineWidth=1.6;c.stroke()}}
  else{c.beginPath();c.moveTo(-27,-2);c.lineTo(-45,-9+f(0)*.7);c.quadraticCurveTo(-53,-5+f(1),-56,3+f(2));c.quadraticCurveTo(-54,11+f(3),-49,14+f(4)*.8);c.lineTo(-27,8);c.closePath();fs(c,'#d9b45a',OUT,1.5);
    c.strokeStyle='rgba(140,95,25,.65)';c.lineWidth=1;c.beginPath();for(let i=0;i<8;i++){const y0=-.5+i*1.1,y1=-7+i*2.7;c.moveTo(-29,y0);c.quadraticCurveTo(-40,(y0+y1)/2,-50+Math.abs(i-3.5)*.8,y1+f(i)*.8)}c.stroke();
    c.strokeStyle='rgba(255,240,180,.55)';c.lineWidth=.9;c.beginPath();c.moveTo(-31,0);c.quadraticCurveTo(-41,-3,-47,-6+f(0)*.6);c.stroke()}
  /* her far leg, behind the stick */
  const sw=Math.sin(t*3.1)*1.4;line(c,0,-4,5,4,OUT,4.4);line(c,5,4,2+sw,12,OUT,4);line(c,0,-4,5,4,D?ROT2:'#2b1f30',2.6);line(c,5,4,2+sw,12,D?ROT2:'#2b1f30',2.2);
  /* the stick: crooked and knotted, curling up at the front (vertebrae in the dark) */
  c.beginPath();c.moveTo(-32,5);c.quadraticCurveTo(-2,4,25,-3);c.quadraticCurveTo(30,-4.5,31,-9);c.strokeStyle=OUT;c.lineWidth=5.2;c.lineCap='round';c.stroke();c.strokeStyle=stick;c.lineWidth=3;c.stroke();
  if(D){for(let x=-26;x<24;x+=6){const y=4-((x+32)/57)*7.5;ell(c,x,y,2.2,2.6);fs(c,BONE,OUT,.9)}}else{c.strokeStyle='rgba(255,220,170,.35)';c.lineWidth=1;c.beginPath();c.moveTo(-24,3.4);c.quadraticCurveTo(0,2.6,22,-3.4);c.stroke();for(const k of[[-12,3.6],[8,1.4]]){ell(c,k[0],k[1],1.8,1.4);fs(c,'#5b3a1c',OUT,.8)}}
  for(const x of[-27,-31]){line(c,x,-1.6,x+.6,8.4,OUT,3.6);line(c,x,-1.6,x+.6,8.4,D?'#9c0f14':'#9a5a2a',2)}
  /* the cape streaming back over the straw (rags with a torn edge in the dark), its lining */
  const top=[],bot=[];for(let i=0;i<=5;i++){top.push([3-i*8,-21+i*1.3+wv(i,.8)*i*.55*A]);bot.push([-2-i*6.8,-6+i*.6+wv(i+.7,.8)*i*.65*A+(D&&i%2?3:0)])}
  c.beginPath();curve(top);const tip=[-41-sp*4,-14+wv(6,.8)*3.4*A];c.lineTo(tip[0],tip[1]);const rb=bot.slice().reverse();for(const p of rb)c.lineTo(p[0],p[1]);c.closePath();fs(c,robe2,OUT,1.4);
  c.beginPath();c.moveTo(top[1][0],top[1][1]+3);for(let i=2;i<=5;i++)c.lineTo(top[i][0],top[i][1]+3+i*.4);c.lineTo(tip[0]+4,tip[1]+2);for(let i=5;i>=1;i--)c.lineTo(bot[i][0]+1,bot[i][1]-2.5);c.closePath();c.fillStyle=D?'rgba(90,10,14,.5)':'rgba(140,40,120,.35)';c.fill();
  if(D){c.fillStyle='#1b0b0e';ell(c,top[3][0]+2,top[3][1]+6,1.6,1.2);c.fill();ell(c,top[4][0]+3,top[4][1]+5,1.2,.9);c.fill()}
  /* the cat, riding behind her with its tail curling (two bats keep up with the hag instead) */
  if(D){for(const b of[[-20,-40,0],[24,-38,2]]){const fx_=b[0]+Math.sin(t*2+b[2])*6,fy=b[1]+Math.cos(t*3+b[2])*4,fw=Math.sin(t*16+b[2])*4;c.fillStyle='#1c1820';c.beginPath();c.moveTo(fx_,fy);c.quadraticCurveTo(fx_-5,fy-4-fw,fx_-9,fy+1);c.quadraticCurveTo(fx_-5,fy,fx_,fy+2);c.quadraticCurveTo(fx_+5,fy,fx_+9,fy+1);c.quadraticCurveTo(fx_+5,fy-4-fw,fx_,fy);c.fill();zeye(c,fx_,fy,.5)}}
  else{const cx=-19,cy=2.4,tl=wv(0,0,3)*3;c.beginPath();c.moveTo(cx-4,cy-3);c.quadraticCurveTo(cx-11,cy-4,cx-10+tl,cy-12);c.quadraticCurveTo(cx-9+tl,cy-15,cx-6+tl,cy-13.5);c.strokeStyle=OUT;c.lineWidth=3.4;c.stroke();c.strokeStyle='#241c2c';c.lineWidth=1.8;c.stroke();
    ell(c,cx,cy-4,5,3.8);fs(c,'#241c2c',OUT,1.2);ell(c,cx+4,cy-8.6,3.4,3.1);fs(c,'#241c2c',OUT,1.1);poly(c,[cx+1.6,cy-10,cx+2.2,cy-14.4,cx+4,cy-11]);fs(c,'#241c2c',OUT,.9);poly(c,[cx+4.6,cy-11,cx+6.4,cy-14.2,cx+6.8,cy-9.6]);fs(c,'#241c2c',OUT,.9);
    c.fillStyle='#ffe08a';ell(c,cx+5.4,cy-9,.8,.8);c.fill();ell(c,cx+3.2,cy-9,.7,.7);c.fill()}
  /* the skirt over the stick, its hem streaming back */
  c.beginPath();curve([[7,-8],[10,1],[5,7+wv(1,1)*1.2*A],[-1,6+wv(2,1)*1.6*A],[-8,8+wv(3,1)*2*A],[-14,4+wv(4,1)*2.2*A],[-7,-8]]);c.closePath();fs(c,robe,OUT,1.4);
  if(!D){c.strokeStyle='#7fe06a';c.lineWidth=1.2;c.beginPath();c.moveTo(5,6.4+wv(1,1)*1.2*A);c.quadraticCurveTo(-4,7.5+wv(2,1)*1.6*A,-13,4.2+wv(4,1)*2.2*A);c.stroke()}else{drip(c,-4,4,4,1)}
  /* her near leg over the stick, a pointed boot */
  line(c,3,-4,11,3,OUT,5);line(c,11,3,8+sw*.6,11.5,OUT,4.6);line(c,3,-4,11,3,stock,3.2);line(c,11,3,8+sw*.6,11.5,stock,2.8);
  poly(c,[6+sw*.6,10,11+sw*.6,10.4,16+sw*.6,12.6,14+sw*.6,14,7+sw*.6,13.6]);fs(c,D?'#1c1820':'#2b2130',OUT,1);
  /* the body, leaning into the flight, a sash */
  c.beginPath();c.moveTo(-6,-7);c.lineTo(7,-7);c.quadraticCurveTo(11,-15,9,-21);c.lineTo(1,-23);c.quadraticCurveTo(-4,-17,-6,-7);c.closePath();fs(c,robe,OUT,1.4);rr(c,-6,-11.5,14,2.8,1);fs(c,D?'#3a2a1c':'#3fae6a',OUT,.9);
  /* the arm forward to the stick */
  c.beginPath();c.moveTo(8,-19);c.quadraticCurveTo(15,-12,18,-3);c.strokeStyle=OUT;c.lineWidth=4.8;c.stroke();c.strokeStyle=robe;c.lineWidth=3;c.stroke();ell(c,18.6,-2.4,2.4,2.2);fs(c,skin,OUT,1);
  /* hair streaming back */
  c.strokeStyle=D?BONE2:'#55555e';c.lineWidth=1.6;c.beginPath();for(let i=0;i<4;i++){c.moveTo(6,-30+i);c.quadraticCurveTo(0,-29+i*1.5+wv(i,1.2)*A,-6-i*2.6-sp*3,-26+i*2.2+wv(i+1,1.2,11)*1.8*A)}c.stroke();
  /* the head: a hooked nose and a grin (a skull with a red eye in the dark) */
  if(D){drawSkull(c,10,-27,.62);zeye(c,12,-28,.8);c.strokeStyle=BONE2;c.lineWidth=1.3;c.beginPath();c.moveTo(6,-31);c.quadraticCurveTo(0,-29,-3+wv(0,1)*1.5,-22);c.stroke()}
  else{ell(c,10,-27,5,5.3);fs(c,skin,OUT,1.3);poly(c,[14,-29,19.5,-26,14.2,-24.6]);fs(c,skin,OUT,1);ell(c,17.6,-25.6,.8,.8);c.fillStyle=OUT;c.fill();c.fillStyle='#1b1020';ell(c,12.4,-28.6,.9,1.1);c.fill();
    c.strokeStyle='#6a3a3a';c.lineWidth=1;c.beginPath();c.moveTo(11.5,-23.6);c.quadraticCurveTo(13.2,-22.4,14.6,-23.6);c.stroke();c.strokeStyle='rgba(40,20,60,.6)';c.beginPath();c.moveTo(10.6,-30.6);c.lineTo(13.6,-30);c.stroke()}
  /* the hat: a wide brim tipped back, and a cone that bends back further the faster she goes, its tip flapping */
  c.save();c.translate(9.5,-31.8);c.rotate(-.12-sp*.1);ell(c,0,0,11.5,2.9);fs(c,hat,OUT,1.4);const tx=-14-sp*8,ty=-13+wv(2,.7,7)*2.6*A;
  c.beginPath();c.moveTo(-5.6,-1);c.quadraticCurveTo(-2,-9,tx*.55,-12+ty*.25);c.quadraticCurveTo(tx*.85,ty-2,tx,ty);c.quadraticCurveTo(tx*.7+2,ty+3,2,-10);c.quadraticCurveTo(5,-6,5.8,-1);c.closePath();fs(c,hat,OUT,1.4);
  line(c,-5.2,-2.6,5.4,-2.6,D?'#9c0f14':'#7fe06a',2);rr(c,-1.4,-4.2,3,3,.6);fs(c,D?BONE:'#e2b84d',OUT,.7);if(D)drawSkull(c,tx*.6,ty*.7-2,.3);c.restore();
  /* the throwing arm: out in front with the next bottle, swung back, then flung forward */
  const h=witchHand(th,br),ex=(5+h[0])/2-(h[1]<-25?3:-2),ey=(-20+h[1])/2+4;c.beginPath();c.moveTo(4,-20);c.quadraticCurveTo(ex,ey,h[0],h[1]);c.strokeStyle=OUT;c.lineWidth=4.8;c.stroke();c.strokeStyle=robe;c.lineWidth=3;c.stroke();
  const shk=br>.5&&th<=0?Math.sin(t*34)*(br-.5)*3:0;glow(c,h[0],h[1],8+ch*1.5+br*12,col,.75+br*.2);
  if(br>.15&&th<=0)for(let i=0;i<5;i++){const g=t*5+i*TAU/5,rr_=6+br*5;c.fillStyle=`rgba(${col},${.9*br})`;ell(c,h[0]+1+Math.cos(g)*rr_,h[1]-4+Math.sin(g)*rr_*.6,1.1+br,1.1+br);c.fill()}
  if(th<.36){c.save();c.translate(h[0]+1+shk,h[1]-3);c.scale(.82+br*.22,.82+br*.22);drawPotion(c,col,D,-.3+th*2+shk*.08);c.restore()}ell(c,h[0],h[1],2.4,2.3);fs(c,skin,OUT,1)}
function WITCH_FLY(c,t,ch,cast,o){flyWitch(c,t,ch,o,false)}
function DWITCH_FLY(c,t,ch,cast,o){flyWitch(c,t,ch,o,true)}
/* a hex in a bottle: a round flask of the hex's colour, a cork (a skull-stoppered flask of dark glass in the dark) */
function drawPotion(c,col,D,rot){c.save();c.rotate(rot||0);glow(c,0,1,11,col,.55);rr(c,-1.7,-7,3.4,4.6,1);fs(c,D?'#3a3540':'#d8efe8',OUT,1);
  ell(c,0,1.6,4.8,4.6);fs(c,D?'#2a2228':'rgba(220,245,240,.9)',OUT,1.2);c.fillStyle=`rgba(${col},.95)`;c.beginPath();c.ellipse(0,1.6,3.8,3.6,0,-.25,Math.PI+.25);c.fill();
  c.fillStyle='rgba(255,255,255,.75)';ell(c,-1.7,.2,1,1.6);c.fill();if(D)drawSkull(c,0,-8.4,.24);else{rr(c,-2,-9.4,4,2.8,1);fs(c,'#a8784a',OUT,.9)}c.restore()}
/* a hexed enemy for a moment: a toad (a rat in the hollowed world), at a toad's size whatever it was */
function TOAD_ART(c,a,k,t,e){const s=1/((e&&e.def.sc)||1),hop=Math.abs(Math.sin(t*5))*2;c.scale(s,s);c.translate(0,-hop);
  if(DEAD){line(c,-9,-4,-20,-2+Math.sin(t*4)*3,OUT,2.6);line(c,-9,-4,-20,-2+Math.sin(t*4)*3,'#c88a8a',1.2);ell(c,0,-6,10,6);fs(c,'#6d6a74',OUT,1.6);ell(c,8,-8,5,4);fs(c,'#7d7a84',OUT,1.3);
    ell(c,6,-12,2.4,3);fs(c,'#c88a8a',OUT,1);zeye(c,10,-9,.8);for(const x of[-5,4])line(c,x,-1,x+1,1,OUT,2);return}
  ell(c,0,-7,11,7.5);fs(c,'#6f9d4e',OUT,1.6);c.fillStyle='#e2e8b0';ell(c,2,-3.5,7,3.4);c.fill();c.fillStyle='rgba(40,70,30,.45)';for(const q of[[-5,-9,2],[0,-11,1.6],[-7,-5,1.4]]){ell(c,q[0],q[1],q[2],q[2]);c.fill()}
  for(const x of[1,7]){ell(c,x,-13.5,3,3);fs(c,'#7fb35a',OUT,1.3);c.fillStyle='#ffe08a';ell(c,x+.4,-13.8,1.6,1.6);c.fill();c.fillStyle='#1b1020';ell(c,x+.6,-13.8,.6,1.3);c.fill()}
  c.strokeStyle=OUT;c.lineWidth=1.2;c.beginPath();c.moveTo(4,-6);c.quadraticCurveTo(8,-4,11,-6.5);c.stroke();for(const x of[-8,6]){ell(c,x,-1,4,1.8);fs(c,'#5a8a3e',OUT,1.1)}}

/* the hut on hen's legs, the Hex tower, the Storm spire, the Broom witch's nest. q.face turns her to her target, q.charge is the hex's step, q.away that she is flying */
function witchTower(c,l,st,D){const t=st.t,B=l>=3&&st.br==='b',q=st.q||{},ch=q.charge||0,col=hexCol(ch),face=q.face||1,cast=st.fire||0,storm=l>=3&&!B;
  const stone=D?(storm?'#2a2228':'#3a3540'):storm?'#4a4058':'#8a8296',stone2=D?'#1c1820':storm?'#352d42':'#6f6880',wood=D?'#3a2a1c':'#7a5a3a';
  const witch=(w,scl)=>{c.save();c.translate(w[0],w[1]);c.scale(face*(scl||w[2]),scl||w[2]);hexWitch(c,ch,cast,t,D);c.restore()};
  /* the ground: moss and toadstools (or blood and fingers) */
  c.fillStyle=D?'rgba(120,10,14,.45)':'rgba(80,100,60,.55)';ell(c,0,-4,36,13);c.fill();
  for(const m of[[-30,-2,1],[29,1,.8],[-19,5,.7]]){c.save();c.translate(m[0],m[1]);c.scale(m[2],m[2]);rr(c,-1.6,-7,3.2,7,1);fs(c,D?BONE2:'#efe6cf',OUT,1);c.beginPath();c.arc(0,-7,5,Math.PI,0);c.closePath();fs(c,D?'#57505c':'#c8443a',OUT,1.2);
    if(D)zeye(c,0,-9,.6);else{c.fillStyle='#fff';ell(c,-2,-9,1,1);c.fill();ell(c,2,-8.5,.8,.8);c.fill()}c.restore()}
  /* the cauldron by the door, bubbling the colour of the hex */
  const cauldron=(x,y,s)=>{c.save();c.translate(x,y);c.scale(s,s);const f=.7+.3*Math.sin(t*11);glow(c,0,2,10,'255,150,50',.4*f);c.fillStyle=`rgba(255,${140+f*60|0},50,.9)`;c.beginPath();c.moveTo(-5,3);c.quadraticCurveTo(-3,-3-f*2,0,3);c.quadraticCurveTo(3,-3-f*2,5,3);c.fill();
    for(const s_ of[-1,1])line(c,s_*7,3,s_*9,-4,OUT,2.4);c.beginPath();c.arc(0,-6,10,0,Math.PI);c.closePath();fs(c,'#2b2130',OUT,1.6);ell(c,0,-6,10,3);fs(c,'#3f3b47',OUT,1.4);ell(c,0,-6,8,2.2);c.fillStyle=`rgb(${col})`;c.fill();
    glow(c,0,-8,14+ch,col,.55);for(let i=0;i<3;i++){const u=(t*.9+i/3)%1;c.strokeStyle=`rgba(${col},${.8*(1-u)})`;c.lineWidth=1.2;ell(c,Math.sin(i*2.3+t)*4,-8-u*16,1.4+u*1.6,1.4+u*1.6);c.stroke()}c.restore()};
  if(l===1){
    /* hen's legs (bird's bones in the dark), a shuffle in the knees */
    for(const s of[-1,1]){const x=s*9,kb=Math.sin(t*2.2+s)*1.5,lc=D?BONE:'#d9a441';line(c,x,-2,x-6+kb,-13,OUT,6);line(c,x-6+kb,-13,x+1,-27,OUT,7);line(c,x,-2,x-6+kb,-13,lc,3.8);line(c,x-6+kb,-13,x+1,-27,lc,4.6);
      if(!D){c.strokeStyle='rgba(120,70,10,.5)';c.lineWidth=1;c.beginPath();for(let k=0;k<3;k++){const u=k/3;c.moveTo(lerp(x,x-6+kb,u)-2,lerp(-2,-13,u));c.lineTo(lerp(x,x-6+kb,u)+2,lerp(-2,-13,u))}c.stroke()}
      for(const g of[-.2,.25,.6])line(c,x,-1,x+Math.cos(g)*8,-1+Math.sin(g)*2,OUT,2.4),line(c,x,-1,x+Math.cos(g)*8,-1+Math.sin(g)*2,lc,1.2);line(c,x,-1,x-5,0,OUT,2.4)}
    cauldron(-26,2,.75);
    /* the hut: logs, a round window lit by the hex, the door behind her, a crooked thatch with a chimney */
    rr(c,-27,-32,54,6,2);fs(c,D?'#2b1c12':'#5b3a22',OUT,1.6);rr(c,-23,-58,46,27,2);fs(c,wood);poly(c,[5,-31,23,-31,23,-58,5,-58]);c.fillStyle='rgba(30,15,5,.2)';c.fill();
    c.strokeStyle=D?'rgba(0,0,0,.4)':'rgba(40,20,5,.45)';c.lineWidth=1.3;c.beginPath();for(let y=-36;y>-58;y-=6){c.moveTo(-23,y);c.lineTo(23,y)}c.stroke();
    for(let y=-34;y>-58;y-=6)for(const x of[-24,24]){ell(c,x,y,2.6,2.6);fs(c,D?'#4a3a2c':'#a8784a',OUT,1)}
    ell(c,-9,-45,6.5,6.5);fs(c,'#1b1020',OUT,1.5);glow(c,-9,-45,14+ch*1.5,col,.5+ch*.04);c.fillStyle=`rgba(${col},.8)`;ell(c,-9,-45,4.6,4.6);c.fill();line(c,-13.6,-45,-4.4,-45,OUT,1.4);line(c,-9,-49.6,-9,-40.4,OUT,1.4);
    if(D){drawSkull(c,-9,-45,.4)}
    rr(c,9,-52,11,21,5);fs(c,'#2b1c12',OUT,1.4);
    poly(c,[-33,-55,31,-55,10,-80,-8,-94]);fs(c,D?'#3a3038':'#b89a52');poly(c,[2,-55,31,-55,10,-80,-1,-87]);c.fillStyle='rgba(60,40,10,.2)';c.fill();c.strokeStyle=D?'rgba(0,0,0,.4)':'rgba(90,60,20,.45)';c.lineWidth=1.2;c.beginPath();for(let i=0;i<7;i++){const x=-28+i*9;c.moveTo(x,-55);c.lineTo(x*.4-3,-83)}c.stroke();
    c.strokeStyle=OUT;c.lineWidth=1.8;c.beginPath();c.moveTo(-33,-55);c.lineTo(31,-55);c.lineTo(10,-80);c.lineTo(-8,-94);c.closePath();c.stroke();
    for(let x=-31;x<30;x+=5)line(c,x,-55,x+1,-51+Math.sin(x)*1.5,D?'#2a2228':'#a8823f',1.6);
    rr(c,13,-84,8,16,1.5);fs(c,D?'#2a2228':'#8d97a8',OUT,1.4);
    for(let i=0;i<3;i++){const u=(t*.4+i/3)%1;c.fillStyle=D?`rgba(40,30,35,${.4*(1-u)})`:`rgba(${col},${.25*(1-u)})`;ell(c,17+Math.sin(u*5+i)*6,-90-u*30,4+u*6,3+u*4);c.fill()}
    /* a charm on a string from the eave */
    c.save();c.translate(-30,-55);c.rotate(Math.sin(t*1.7)*.2);line(c,0,0,0,10,'#b89360',1);if(D)drawSkull(c,0,13,.32);else{poly(c,[0,10,3,14,0,19,-3,14]);fs(c,'#e2b84d',OUT,1)}c.restore();
    /* the porch she stands on */
    rr(c,4,-30,28,4,1.5);fs(c,D?'#2b1c12':'#8c5c30',OUT,1.3);line(c,30,-26,30,-6,OUT,3);line(c,30,-26,30,-6,wood,1.6);
    witch(HEXW[1]);return}
  const h=l===2?64:74,lean=l===2?3:0;
  /* the tower: leaning stone, a lit window, a door, ivy (or runes, on the Storm spire) */
  poly(c,[-21,0,21,0,16+lean,-h,-16+lean,-h]);fs(c,stone);poly(c,[3,0,21,0,16+lean,-h,3+lean,-h]);c.fillStyle='rgba(20,10,40,.22)';c.fill();
  c.strokeStyle='rgba(20,15,35,.35)';c.lineWidth=1.3;c.beginPath();let r=0;for(let y=-9;y>-h+4;y-=9,r++){const u=-y/h,hw=21-5*u,cx=lean*u;c.moveTo(cx-hw+1,y);c.lineTo(cx+hw-1,y);for(let x=-hw+5+(r%2)*6;x<hw-2;x+=12){c.moveTo(cx+x,y);c.lineTo(cx+x,y+9)}}c.stroke();
  c.beginPath();c.moveTo(-7,0);c.lineTo(-7,-12);c.quadraticCurveTo(0,-22,7,-12);c.lineTo(7,0);c.closePath();fs(c,'#1b1020');
  const wy=-h*.55,wx=lean*.55;c.beginPath();c.moveTo(wx-5,wy+7);c.lineTo(wx-5,wy-2);c.quadraticCurveTo(wx,wy-10,wx+5,wy-2);c.lineTo(wx+5,wy+7);c.closePath();fs(c,'#1b1020',OUT,1.4);glow(c,wx,wy,12+ch*1.5,col,.55);c.fillStyle=`rgba(${col},.85)`;c.beginPath();c.moveTo(wx-3,wy+6);c.lineTo(wx-3,wy-1.5);c.quadraticCurveTo(wx,wy-7,wx+3,wy-1.5);c.lineTo(wx+3,wy+6);c.fill();
  if(storm||D){for(let k=0;k<4;k++){const y=-12-k*h*.2,g=.5+.5*Math.sin(t*3+k*1.7),x=(k%2?-11:11)+lean*(-y/h);c.strokeStyle=`rgba(${col},${.35+.5*g})`;c.lineWidth=1.5;c.beginPath();c.moveTo(x,y-4);c.lineTo(x,y+4);c.moveTo(x-3,y-1);c.lineTo(x+3,y+2);c.stroke();if(g>.85)glow(c,x,y,7,col,.6)}}
  else{c.strokeStyle='#4f8a3a';c.lineWidth=2;c.beginPath();c.moveTo(-19,0);c.quadraticCurveTo(-24,-20,-14,-34);c.quadraticCurveTo(-8,-44,-16,-54);c.stroke();for(const p of[[-21,-12],[-17,-30],[-12,-40],[-15,-50]]){ell(c,p[0],p[1],3.4,2.2);fs(c,'#5f9a44',OUT,1)}}
  if(D){drip(c,-10,-h*.3,7,1.4);drip(c,12,-h*.7,5,1.2);for(let i=0;i<3;i++)drawSkull(c,-8+i*8,-h+8,.32)}
  cauldron(25,3,.8);
  /* the corbels and the balcony */
  for(const x of[-14,0,14]){poly(c,[x-4+lean,-h,x+4+lean,-h,x+lean,-h+8]);fs(c,stone2,OUT,1.2)}
  rr(c,-27+lean,-h-3,54,6,2);fs(c,D?'#2b1c12':'#5b3a22',OUT,1.6);for(const x of[-25,-13,13,25]){line(c,x+lean,-h-3,x+lean,-h-13,OUT,3);line(c,x+lean,-h-3,x+lean,-h-13,D?BONE2:'#8c5c30',1.4)}line(c,-26+lean,-h-13,26+lean,-h-13,OUT,3);line(c,-26+lean,-h-13,26+lean,-h-13,D?BONE2:'#8c5c30',1.4);
  if(B){/* the nest: a great ring of twigs, a broom rack, a cat; she rests here between flights */
    c.save();c.translate(lean,-h-14);ell(c,0,0,30,9);fs(c,D?'#2b1c12':'#6b4a2a',OUT,2);c.strokeStyle=D?BONE2:'#9a7a4a';c.lineWidth=1.4;c.beginPath();for(let i=0;i<16;i++){const g=i*TAU/16;c.moveTo(Math.cos(g)*30,Math.sin(g)*9);c.lineTo(Math.cos(g+.5)*22,Math.sin(g+.5)*6-3)}c.stroke();
      ell(c,0,-2,20,5);c.fillStyle='#1b1020';c.fill();glow(c,0,-4,24,col,.35+ch*.04);
      line(c,-24,-2,-26,-34,OUT,3.4);line(c,-24,-2,-26,-34,D?BONE2:'#7a4a22',1.8);glow(c,-26,-38,10,D?'120,255,120':'255,210,120',.7);rr(c,-29,-42,6,7,1.5);fs(c,D?'#1c1820':'#f4c542',OUT,1.2);
      /* the cat: sat on the rim, tail curling (a cat's skeleton in the dark) */
      c.save();c.translate(22,-4);const tl=Math.sin(t*1.6)*3;c.strokeStyle=OUT;c.lineWidth=3.4;c.beginPath();c.moveTo(-3,-2);c.quadraticCurveTo(-9,-4,-8+tl,-14);c.stroke();c.strokeStyle=D?BONE2:'#2b2130';c.lineWidth=1.8;c.stroke();
        ell(c,0,-6,4.6,6);fs(c,D?BONE2:'#2b2130',OUT,1.2);ell(c,1,-14,3.8,3.4);fs(c,D?BONE2:'#2b2130',OUT,1.2);poly(c,[-1.6,-16,-1,-20.5,1,-17]);fs(c,D?BONE2:'#2b2130',OUT,1);poly(c,[1.4,-17,3,-20.5,3.8,-16]);fs(c,D?BONE2:'#2b2130',OUT,1);
        if(D){zeye(c,0,-14,.6);zeye(c,2.6,-14,.6)}else{c.fillStyle='#ffe08a';ell(c,0,-14,.8,.8);c.fill();ell(c,2.6,-14,.8,.8);c.fill()}c.restore();
      if(!q.away){c.save();c.translate(0,-18);c.scale(.62,.62);(D?DWITCH_FLY:WITCH_FLY)(c,t,ch,cast);c.restore()}
      /* a weathervane: a witch on a broom, in iron */
      line(c,8,-4,8,-40,OUT,2.4);line(c,8,-4,8,-40,'#4d566b',1.2);c.save();c.translate(8,-44);c.rotate(Math.sin(t*.7)*.3);line(c,-9,0,9,0,OUT,2.4);poly(c,[-9,0,-14,-2,-14,2]);fs(c,'#4d566b',OUT,1);ell(c,1,-4,2,2.4);fs(c,'#4d566b',OUT,1);poly(c,[-1,-6,3,-6,0,-12]);fs(c,'#4d566b',OUT,1);c.restore();
      c.restore();return}
  /* the room behind her, its witch's-hat roof (the Storm spire's taller, with a rod and a cloud) */
  rr(c,-15+lean,-h-30,30,18,2);fs(c,stone2);c.beginPath();c.moveTo(-5+lean,-h-13);c.lineTo(-5+lean,-h-22);c.quadraticCurveTo(lean,-h-28,5+lean,-h-22);c.lineTo(5+lean,-h-13);c.closePath();fs(c,'#1b1020',OUT,1.2);
  const ct=storm?-h-74:-h-66,sw=Math.sin(t*1.3)*2;ell(c,lean,-h-30,26,6.5);fs(c,D?'#1c1820':'#2e2140',OUT,1.7);
  c.beginPath();c.moveTo(-17+lean,-h-31);c.quadraticCurveTo(-6+lean,-h-50,-12+lean+sw,ct);c.quadraticCurveTo(4+lean,-h-50,17+lean,-h-31);c.closePath();fs(c,D?'#1c1820':storm?'#241a30':'#3a2a52',OUT,1.7);
  c.beginPath();c.moveTo(1+lean,-h-31);c.quadraticCurveTo(4+lean,-h-50,-12+lean+sw,ct);c.quadraticCurveTo(10+lean,-h-50,17+lean,-h-31);c.closePath();c.fillStyle='rgba(0,0,0,.2)';c.fill();
  line(c,-16+lean,-h-34,16+lean,-h-34,D?'#9c0f14':'#7fe06a',3);rr(c,-2.5+lean,-h-36.5,5,5,1);fs(c,D?BONE:'#e2b84d',OUT,1);
  if(D)drawSkull(c,-12+lean+sw,ct-4,.4);
  if(storm){/* the rod, and the storm it draws: bigger and blacker as the hex grows, flickering past the fourth step */
    line(c,-12+sw,ct,-12+sw,ct-16,OUT,2.4);line(c,-12+sw,ct,-12+sw,ct-16,'#c5ccd8',1.2);const cs=1+ch*.07,cy=ct-30;
    c.save();c.translate(-12+sw,cy);c.scale(cs,cs);for(const b of[[-16,4,13,8],[0,0,17,11],[16,4,13,8],[-6,-6,12,8],[9,-7,11,7]]){ell(c,b[0]+Math.sin(t*.6+b[0])*1.5,b[1],b[2],b[3]);fs(c,D?'#2a1c22':'#3a3448',null)}
      for(const b of[[0,0,17,11],[-6,-6,12,8]]){c.fillStyle=D?'rgba(255,60,50,.08)':'rgba(255,255,255,.08)';ell(c,b[0],b[1]-3,b[2]*.8,b[3]*.6);c.fill()}
      if(ch>4&&Math.sin(t*23)*Math.sin(t*7.7)>.55){glow(c,0,2,30,col,.7);c.strokeStyle=`rgba(${col},.95)`;c.lineWidth=1.8;c.beginPath();c.moveTo(-6,6);c.lineTo(-1,14);c.lineTo(-5,18);c.lineTo(1,28);c.stroke()}
      c.strokeStyle=D?'rgba(180,40,40,.35)':'rgba(170,190,230,.35)';c.lineWidth=1;c.beginPath();for(let i=0;i<5;i++){const x=-14+i*7,u=(t*2+i*.37)%1;c.moveTo(x,10+u*10);c.lineTo(x-2,14+u*10)}c.stroke();c.restore()}
  witch(HEXW[Math.min(3,l)])}
TOWER_ART.loom=(c,l,st)=>witchTower(c,l,st,false);
DTOWER_ART.loom=(c,l,st)=>witchTower(c,l,st,true);

/* the Great ballista on its trestle, aimed at st.aim (screen angle), q.wind = winch.
   The bow is drawn side on and flipped when it faces left, so it is never upside down */
function ballistaArt(c,st,D){const t=st.t,q=st.q||{},wind=q.wind==null?1:q.wind,aim=st.aim==null?.25:st.aim,fire=st.fire||0,P=-46,wood=D?'#3a2a1c':'#8c5c30',wood2=D?'#2b1c12':'#6b4a2a';
  rr(c,-36,-14,72,16,3);fs(c,D?'#3a3540':STONE);poly(c,[4,-14,36,-14,36,2,4,2]);c.fillStyle='rgba(45,45,95,.17)';c.fill();courses(c,-35,35,-2,-12,6,'rgba(43,33,48,.3)',true);
  if(D)for(const x of[-24,-8,10,26])drawSkull(c,x,-7,.36);
  for(const x of[-28,-10,10,28]){line(c,x,-12,x*.9,P,OUT,8.5);line(c,x,-12,x*.9,P,wood2,5.6);c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=1.2;c.beginPath();c.moveTo(x+1.5,-14);c.lineTo(x*.9+1.5,P+2);c.stroke()}
  for(const s of[-1,1]){line(c,s*28,-14,s*9,P+4,OUT,4.6);line(c,s*28,-14,s*9,P+4,wood,2.6);line(c,s*10,-14,s*25,P+4,OUT,4.6);line(c,s*10,-14,s*25,P+4,wood,2.6)}
  if(D)drip(c,-9,P+8,8,1.4);
  rr(c,-40,P-8,80,10,2);fs(c,wood);c.strokeStyle='rgba(40,25,10,.4)';c.lineWidth=1.2;c.beginPath();for(let x=-30;x<40;x+=10){c.moveTo(x,P-8);c.lineTo(x,P+2)}c.stroke();rr(c,-41,P-9,82,4,1.5);fs(c,D?'#1c1820':'#5b3a22',OUT,1.2);
  /* the bolt rack */
  for(let i=0;i<3;i++){const x=-34+i*4;line(c,x,P-8,x+1,P-32,OUT,2.8);line(c,x,P-8,x+1,P-32,D?BONE:'#b89360',1.4);poly(c,[x-1.6,P-32,x+2.6,P-32,x+.5,P-37]);fs(c,D?BONE2:'#cfd4dc',OUT,.8)}
  /* the banner at the back */
  line(c,34,P-8,34,P-56,OUT,2.6);line(c,34,P-8,34,P-56,wood2,1.4);flag(c,34,P-56,t,D?'#5e0a0e':'#2f4a3e',16,9);if(D)drawSkull(c,34,P-60,.36);
  /* the turntable */
  ell(c,0,P-10,22,6.5);fs(c,D?'#2a2228':IRON,OUT,1.6);ell(c,0,P-11,16,4.4);fs(c,D?'#3a3540':'#6d7486',null);
  /* the winch at the back, the man who turns it */
  const wa=wind*TAU*3;c.save();c.translate(-16,P-18);ell(c,0,0,6,6);fs(c,wood2,OUT,1.6);c.rotate(wa);for(let i=0;i<4;i++){c.rotate(Math.PI/2);line(c,0,0,10,0,OUT,3);line(c,0,0,10,0,D?BONE2:'#9a7a4a',1.4)}c.restore();
  const man=(x,y,s,arm,carry)=>{c.save();c.translate(x,y);c.scale(s,s);for(const lx of[-2.5,2.5])line(c,lx,-1,lx,-9,OUT,3.4),line(c,lx,-1,lx,-9,D?ROT2:'#4a3a2e',2);rr(c,-5,-21,10,13,2.5);fs(c,D?RAG:'#2f4a3e',OUT,1.3);
    if(D){drawSkull(c,0,-25,.5);zeye(c,1.6,-25.5,.6)}else{ell(c,0,-25,4.3,4.3);fs(c,'#f0c9a0',OUT,1.2);c.beginPath();c.arc(0,-26,4.8,Math.PI,0);c.closePath();fs(c,'#7a8292',OUT,1.1)}
    line(c,3,-17,8+arm*2,-14-arm*5,OUT,3.2);line(c,3,-17,8+arm*2,-14-arm*5,D?ROT:'#f0c9a0',1.6);
    if(carry){line(c,-8,-20,12,-24,OUT,3);line(c,-8,-20,12,-24,D?BONE:'#b89360',1.5);poly(c,[12,-26,17,-24.5,12,-22]);fs(c,D?BONE2:'#cfd4dc',OUT,.8)}c.restore()};
  man(-26,P-8,.8,Math.sin(wa)*.5+.5,false);
  /* the engine itself */
  const L=Math.cos(aim)<0,a=clamp(Math.atan2(Math.sin(L?Math.PI-aim:aim),Math.cos(L?Math.PI-aim:aim)),-1.25,1.25),rec=fire*5;   /* ±1.25 rad so it can aim at enemies below it too */for(const s of[-1,1]){line(c,s*7,P-10,s*3,P-20,OUT,5);line(c,s*7,P-10,s*3,P-20,D?BONE2:IRON,2.6)}c.save();c.translate(2,P-20);if(L)c.scale(-1,1);c.rotate(a);c.translate(-rec,0);
    rr(c,-30,-4.5,60,9,2.5);fs(c,wood,OUT,1.8);ell(c,0,0,3,3);fs(c,D?BONE:'#c5ccd8',OUT,1);if(D){for(let x=-24;x<26;x+=7){rr(c,x,-4.5,5.6,9,2);fs(c,BONE,OUT,.9)}}else{for(const x of[-18,0,16]){rr(c,x,-4.6,3.4,9.2,1);fs(c,IRON,OUT,.9)}c.fillStyle='rgba(255,255,255,.15)';rr(c,-24,-3,50,2,1);c.fill()}
    /* the bow, side on: two arms out of an iron head (a jawbone in the dark) */
    rr(c,18,-8,9,16,2);fs(c,D?'#2a2228':IRON,OUT,1.6);const nut=lerp(16,-20,Math.max(wind,fire>0?0:wind)),flex=wind*4;
    for(const s of[-1,1]){c.beginPath();c.moveTo(22,s*6);c.quadraticCurveTo(15-flex,s*15,10-flex*1.5,s*21);c.strokeStyle=OUT;c.lineWidth=6;c.stroke();c.strokeStyle=D?BONE:'#5b3a1c';c.lineWidth=3.6;c.stroke()}
    c.strokeStyle=D?'#c2545a':'#f4f0e4';c.lineWidth=1.3;c.beginPath();c.moveTo(10-flex*1.5,-21);c.lineTo(nut,0);c.lineTo(10-flex*1.5,21);c.stroke();
    if(wind>.55&&fire<.3){line(c,nut,0,nut+40,0,OUT,4);line(c,nut,0,nut+40,0,D?BONE:'#7a4a22',2.2);poly(c,[nut+40,-3.4,nut+49,0,nut+40,3.4]);fs(c,D?BONE2:'#cfd4dc',OUT,1);line(c,nut+2,0,nut-3,-3,'#c8443a',1.6);line(c,nut+2,0,nut-3,3,'#c8443a',1.6)}
    c.restore();
  man(26,P-8,.8,0,wind<.55)}
/* the bolt in flight (pointing +x): an iron head on a long shaft, three fins, a streak behind (a bone spear, and a red one, in the dark) */
function drawPBolt(c,D){line(c,-90,0,-36,0,D?'rgba(255,90,70,.3)':'rgba(255,255,255,.35)',3);if(D)glow(c,0,0,14,'255,70,50',.7);
  line(c,-36,0,0,0,OUT,4.4);line(c,-36,0,0,0,D?BONE:'#7a4a22',2.4);poly(c,[0,-4,11,0,0,4,2,0]);fs(c,D?BONE2:'#cfd4dc',OUT,1.2);
  for(const s of[-1,1])poly(c,[-36,0,-30,0,-38,s*5]),fs(c,D?'#9c0f14':'#c8443a',OUT,.9)}

/* a gold note over everything that hears a drum: on the beat it swells */
function drawDrumNotes(c,t){let on=false;for(const d of G.towers)if(d.type==='drum'&&!d.dead&&d.buildT>=1){on=true;break}if(!on)return;const cl=DEAD?'#ff6a4a':'#ffd24d',gl=DEAD?'255,90,70':'255,224,138';
  const one=(x,y,ph)=>{const s=1+.18*Math.max(0,Math.sin(t*6+ph));c.save();c.translate(x,y+Math.sin(t*3+ph)*2);c.scale(s,s);glow(c,0,-5,11,gl,.45);
    line(c,3,-1,3,-13,OUT,3.4);c.beginPath();c.moveTo(3,-13);c.quadraticCurveTo(9,-11,8,-4);c.strokeStyle=OUT;c.lineWidth=3.4;c.stroke();c.strokeStyle=cl;c.lineWidth=1.6;c.stroke();line(c,3,-1,3,-13,cl,1.6);ell(c,0,0,4,3);fs(c,cl,OUT,1.3);c.restore()};
  for(const o of G.towers){if(o.dead||o.type==='drum'||o.type==='gate'||o.buildT<1||o.def.temp)continue;if(drumAt(o.x,o.y,'haste')>0)one(o.x+18,o.y-o.def.top[o.lvl-1]-4,o.x*.013)}
  const h=G.hero;if(h&&!h.dead&&drumAt(h.x,h.y,'haste')>0)one(h.x+16,h.y-h.def.top[0]-14,1.3)}
