
/* ================= the Delving rig and the Crusher =================
   the tower key is 'flail' so saves, kits and favors stay valid.
   Levels 1, 2 and the Earthsplitter drill: when the auger bites, a crack runs along the road and throws up rock (quakeStart, drawQuake in 043-twins.js).
   The Crusher drops a stone block on whatever comes close. q.spin turns the auger, q.bite (1 on a bite, falling) drives it down;
   q.lift raises the block (0 just dropped, 1 ready), q.slam = dust of a drop. On icons and in the Almanac q is empty: st.t and st.fire stand in.
   D = the hollowed world. Origin = base centre, y up is negative */

const DIRT='#7a5a3c',DIRT2='#5a4130';
/* a post or a beam: timber with a grain line, or in the dark a long bone with knuckled ends */
function delvePost(c,x0,y0,x1,y1,w,col,D){line(c,x0,y0,x1,y1,OUT,w+2.6);line(c,x0,y0,x1,y1,D?BONE2:col,w);
  if(D){const a=Math.atan2(y1-y0,x1-x0),nx=-Math.sin(a)*w*.42,ny=Math.cos(a)*w*.42;for(const p of[[x0,y0],[x1,y1]])for(const s of[-1,1]){ell(c,p[0]+nx*s,p[1]+ny*s,w*.55,w*.55);fs(c,BONE,OUT,1)}
    line(c,x0+(x1-x0)*.2,y0+(y1-y0)*.2,x0+(x1-x0)*.8,y0+(y1-y0)*.8,'rgba(255,255,255,.35)',Math.max(.8,w*.22))}
  else line(c,x0+(x1-x0)*.06+.8,y0+(y1-y0)*.06,x0+(x1-x0)*.94+.8,y0+(y1-y0)*.94,'rgba(40,20,5,.35)',Math.max(.8,w*.2))}
/* the auger, hanging from its swivel at (x,y0) down into the ground at y1: a screw that turns with spin (an iron one, red hot at the bottom when hot; a spine in the dark) */
function delveAuger(c,x,y0,y1,w,spin,hot,D){const p=w*1.05,ph=((spin/TAU)%1+1)%1;
  rr(c,x-w*.32,y0,w*.64,y1-y0,w*.3);fs(c,D?BONE2:'#5d6678',OUT,1.4);
  for(let i=-1;i<40;i++){const y=y0+5+(i+ph)*p;if(y<y0+3)continue;if(y>y1-1)break;const u=(y-y0)/(y1-y0),h=hot?clamp((u-.45)/.55,0,1):0;
    if(D){ell(c,x,y,w*.82,w*.36);fs(c,h>0?`rgb(255,${200-h*120|0},${150-h*110|0})`:BONE,OUT,1.1);const s=(i%2?1:-1);line(c,x+s*w*.7,y,x+s*w*1.15,y-w*.3,OUT,2.6);line(c,x+s*w*.7,y,x+s*w*1.15,y-w*.3,BONE2,1.2);continue}
    poly(c,[x-w,y+w*.34,x+w,y-w*.34,x+w,y-w*.34+2.8,x-w,y+w*.34+2.8]);fs(c,h>0?`rgb(${lerp(178,255,h)|0},${lerp(186,120,h)|0},${lerp(198,40,h)|0})`:'#b3bbc7',OUT,1.1);
    line(c,x-w*.8,y+w*.27,x+w*.6,y-w*.2,h>.5?'rgba(255,240,200,.8)':'rgba(255,255,255,.55)',1)}
  if(hot){glow(c,x,y1-2,w*2.6,'255,120,40',.75)}}
/* a dwarf miner (a hooded skeleton in the dark), feet at (x,y), his hands on (hx,hy) (the crank, the lever), looking that way */
function delveMiner(c,x,y,s,hx,hy,t,D,lamp){c.save();c.translate(x,y);c.scale(s,s);const f=hx<x?-1:1,lx=(hx-x)/s,ly=(hy-y)/s,br=Math.sin(t*2.3)*.6;
  for(const q of[[-4,0],[3.6,0]]){rr(c,q[0]-3.4,-6,6.8,6.6,2);fs(c,D?ROT2:'#4a3a2e',OUT,1.3)}
  ell(c,0,-14+br*.3,11,10);fs(c,D?RAG:'#3f6a8a',OUT,1.6);if(!D){rr(c,-7,-17,14,12,3);fs(c,'#8c5c30',OUT,1.2);line(c,-7,-15,7,-15,'#6b4a2a',1)}else{for(let i=0;i<3;i++)line(c,-5,-17+i*3,5,-17+i*3,BONE,1.4)}
  const sh=[f*4,-19];line(c,sh[0],sh[1],lx,ly,OUT,5.6);line(c,sh[0],sh[1],lx,ly,D?BONE2:'#3f6a8a',3.6);ell(c,lx,ly,2.8,2.8);fs(c,D?BONE:'#f0c9a0',OUT,1.1);
  if(D){drawSkull(c,f*1,-27,.62);zeye(c,f*3,-28,.8);c.beginPath();c.moveTo(-8,-25);c.quadraticCurveTo(-2,-40,8,-26);c.quadraticCurveTo(0,-31,-8,-25);fs(c,RAG2,OUT,1.3)}
  else{ell(c,f*1,-27,6.2,6);fs(c,'#f0c9a0',OUT,1.3);ell(c,f*5.4,-26.6,2.2,1.9);fs(c,'#e8a882',OUT,1);
    c.beginPath();c.moveTo(-4.8*f,-26);c.quadraticCurveTo(-6*f,-15,f*1.5,-12);c.quadraticCurveTo(f*7.5,-15,f*6.6,-24);c.quadraticCurveTo(f*2,-22,-4.8*f,-26);fs(c,'#c8743a',OUT,1.2);
    c.fillStyle='#1b1020';ell(c,f*3.4,-28.6,.9,1.1);c.fill();
    c.beginPath();c.arc(f*.6,-29.5,7,Math.PI,0);c.closePath();fs(c,'#e2b84d',OUT,1.3);rr(c,-7.6,-30.4,15.2,2.6,1);fs(c,'#c99a32',OUT,1)}
  if(lamp){const lx2=f*4.5,ly2=-36;rr(c,lx2-1.8,ly2,3.6,3,1);fs(c,D?BONE:'#efe6cf',OUT,.9);glow(c,lx2,ly2-2,12,D?'120,255,120':'255,210,120',.75);c.fillStyle=D?'#b8ff9a':'#ffe08a';ell(c,lx2,ly2-1.6,1.2,1.8);c.fill()}
  c.restore()}
/* the hole the auger works in, and the near lip drawn over the auger */
function delveHole(c,y,rx,ry,col,D,hot,t){ell(c,0,y,rx+4,ry+2.5);fs(c,col,OUT,1.5);ell(c,0,y-.5,rx,ry);c.fillStyle=hot?'#3a1206':'#120a0e';c.fill();
  if(hot){const f=.75+.25*Math.sin(t*5);c.fillStyle=`rgba(255,${120+f*60|0},40,.95)`;ell(c,0,y+.5,rx*.8,ry*.6);c.fill();glow(c,0,y-2,rx*2.6,D?'255,60,40':'255,140,50',.7*f)}}
function delveLip(c,y,rx,ry,col,D){c.beginPath();c.ellipse(0,y,rx+4,ry+2.5,0,0,Math.PI);c.ellipse(0,y-.5,rx,ry,0,Math.PI,0,true);c.closePath();fs(c,col,OUT,1.4);
  for(let i=0;i<5;i++){const a=.4+i*.58;ell(c,Math.cos(a)*(rx+2),y+Math.sin(a)*(ry+1.2),2.6,1.8);fs(c,D?BONE2:'#a9a39a',OUT,.9)}}

/* the rig: a timber derrick over a hole (level 1), a steam bore on a stone floor (level 2), the Earthsplitter's iron frame over the fire (level 3) */
function delveRig(c,l,st,D){const t=st.t,q=st.q||{},fire=st.fire||0,bite=q.bite!=null?q.bite:fire,spin=q.spin!=null?q.spin:t*2.4+fire*6,hot=l>=3;
  const wood=D?BONE2:'#9a6a38',dark=D?'#2a2228':'#3a3f4f',H=[0,72,88,98][l],hy=l===1?0:-9,hr=[0,12,12,14][l];
  const legX=(s,y,b)=>s*lerp(b,4,(hy+2-y)/(hy+2+H));
  /* the ground: dug earth, a spoil heap with a shovel in it (in the dark a grave mound, a headstone and a skull) */
  c.fillStyle=D?'rgba(70,20,24,.45)':'rgba(90,65,40,.42)';ell(c,0,-2,37,13);c.fill();
  if(l===1){ell(c,-25,-4,12,8);fs(c,D?'#3a2c2a':DIRT,OUT,1.5);for(const p of[[-29,-6],[-22,-9],[-19,-3]]){ell(c,p[0],p[1],2.2,1.6);fs(c,D?BONE2:'#a9a39a',OUT,.8)}
    if(D){c.save();c.translate(-28,-9);c.rotate(-.2);rr(c,-5,-15,10,15,4);fs(c,'#6d6a74',OUT,1.4);line(c,-2,-10,2,-10,OUT,1.2);line(c,0,-12,0,-7,OUT,1.2);c.restore();drawSkull(c,-18,-6,.36)}
    else{line(c,-24,-8,-31,-27,OUT,3.4);line(c,-24,-8,-31,-27,'#8c5c30',1.8);c.save();c.translate(-23,-6);c.rotate(-.35);poly(c,[-3,-4,3,-4,3.5,2,0,5,-3.5,2]);fs(c,'#b3bbc7',OUT,1.1);c.restore()}}
  else{/* a stone floor (level 2), iron-bound and cracked with the heat (level 3): tombstones in the dark */
    rr(c,-34,-13,68,15,3);fs(c,D?'#3a3540':hot?'#5d5866':STONE2);poly(c,[6,-13,34,-13,34,2,6,2]);c.fillStyle='rgba(45,45,95,.18)';c.fill();courses(c,-33,33,-1,-12,6,'rgba(43,33,48,.32)',true);
    if(D)for(const x of[-27,27]){rr(c,x-4,-24,8,12,3.5);fs(c,'#6d6a74',OUT,1.2)}
    if(hot){c.strokeStyle='rgba(255,120,40,.85)';c.lineWidth=1.4;c.beginPath();c.moveTo(-28,-2);c.lineTo(-20,-6);c.lineTo(-14,-3);c.moveTo(18,-11);c.lineTo(24,-6);c.lineTo(30,-8);c.stroke();rr(c,-35,-14,70,3,1.2);fs(c,dark,OUT,1)}}
  /* the back leg, the hole, the auger, then the hole's near lip over it */
  delvePost(c,0,hy-6,0,hy-H,l===1?3.4:4,D?BONE2:hot?dark:'#7c5228',D);
  delveHole(c,hy,hr,hr*.38,D?'#3a2c2a':l===1?DIRT2:'#4a4550',D,hot,t);
  const ay=hy-H*.62+bite*H*.16,aw=[0,6,7.5,9][l];delveAuger(c,0,ay,hy+1,aw,spin,hot,D);
  delveLip(c,hy,hr,hr*.38,D?'#3a2c2a':l===1?DIRT2:'#4a4550',D);
  if(bite>.35){const k=bite;c.fillStyle=hot?`rgba(255,${150+k*80|0},60,${k})`:D?`rgba(90,20,24,${k*.8})`:`rgba(120,90,60,${k*.8})`;for(let i=0;i<6;i++){const a=Math.PI+.25+i*.5,r=hr+4+(1-k)*12;ell(c,Math.cos(a)*r,hy-4-Math.abs(Math.sin(a))*(1-k)*14,2.2,2.2);c.fill()}}
  /* the two front legs, braced, banded with iron (a lattice of iron girders on the Earthsplitter) */
  const b0=l===1?21:l===2?24:26,lw=l===1?4:l===2?4.6:5.4,lc=hot?dark:'#8c5c30';
  for(const s of[-1,1])delvePost(c,s*b0,hy+5,s*4,hy-H,lw,lc,D);
  const braces=l===1?[-28]:l===2?[-30,-56]:[-28,-52,-74];
  for(const y of braces){const yy=hy+y;delvePost(c,legX(-1,yy,b0),yy,legX(1,yy,b0),yy,l===1?2.6:3,hot?'#4d566b':'#7c5228',D)}
  if(l>=2){const y1=hy+braces[0],y2=hy+braces[1];for(const s of[-1,1]){line(c,legX(-s,y1,b0),y1,legX(s,y2,b0),y2,OUT,3.2);line(c,legX(-s,y1,b0),y1,legX(s,y2,b0),y2,D?BONE2:hot?'#4d566b':'#6b4a2a',1.6)}}
  if(hot&&!D){for(let i=0;i<5;i++){const y=hy-10-i*17;for(const s of[-1,1]){ell(c,legX(s,y,b0),y,1.2,1.2);c.fillStyle='#c5ccd8';c.fill()}}}
  if(l>=2&&!D){for(const s of[-1,1])for(const y of[-20,-50]){const yy=hy+y,x=legX(s,yy,b0);rr(c,x-3.6,yy-2,7.2,4,1);fs(c,IRON,OUT,1)}}
  /* the crown block and its turning pulley, the rope down to the auger's swivel */
  const cy=hy-H;rr(c,-10-l,cy-4,20+l*2,7,2);fs(c,D?BONE:hot?dark:'#6b4a2a',OUT,1.5);if(hot&&!D){line(c,-11,cy-.5,11,cy-.5,'#c8443a',1.6)}
  c.save();c.translate(0,cy+5);ell(c,0,0,5,5);fs(c,D?BONE2:'#c5ccd8',OUT,1.3);c.rotate(spin*.6);for(let i=0;i<3;i++){c.rotate(TAU/3);line(c,0,0,4.2,0,OUT,1.2)}c.restore();
  c.strokeStyle=D?'#c2545a':'#d9c48a';c.lineWidth=1.4;c.beginPath();c.moveTo(-1.5,cy+9);c.lineTo(-1.5,ay-3);c.moveTo(1.5,cy+9);c.lineTo(1.5,ay-3);c.stroke();
  rr(c,-4.5,ay-7,9,7,2);fs(c,D?BONE:IRON,OUT,1.2);
  if(D&&l>=2)drawSkull(c,0,cy-8,.42);
  /* level 1: a windlass on the right leg and the miner who winds it; a lantern on a hook */
  const ca=spin*.9;
  if(l===1){const wx=legX(1,-24,b0)+2,wy=-24;rr(c,wx-3,wy-4,9,8,2.5);fs(c,D?BONE2:'#7c5228',OUT,1.3);c.strokeStyle=D?'#c2545a':'#d9c48a';c.lineWidth=1.3;c.beginPath();c.moveTo(wx+2,wy-4);c.lineTo(5,cy+6);c.stroke();
    const hx=wx+6+Math.cos(ca)*6,hy2=wy+Math.sin(ca)*6;line(c,wx+5,wy,hx,hy2,OUT,3);line(c,wx+5,wy,hx,hy2,D?BONE:'#b3bbc7',1.4);
    delveMiner(c,30,5,.62,hx,hy2,t,D,true);
    c.save();c.translate(legX(-1,-42,b0)-2,-42);c.rotate(Math.sin(t*1.8)*.12);line(c,0,0,0,6,OUT,1.4);rr(c,-3,6,6,8,2);fs(c,D?'#1c1820':'#3a3540',OUT,1.1);glow(c,0,10,16,D?'120,255,120':'255,200,110',.6);c.fillStyle=D?'#b8ff9a':'#ffd36b';ell(c,0,10,1.6,2.4);c.fill();c.restore();return}
  /* level 2 and 3: a boiler with its chimney on the left (a furnace with a glowing grate on the Earthsplitter; a cauldron of bones in the dark), a flywheel on the right, the miner at a lever */
  const bx=-27,by=hy-2,bh=l===2?34:38;rr(c,bx-9,by-bh,18,bh,6);fs(c,D?'#3a3038':hot?'#3a3540':'#c98b4a',OUT,1.6);
  c.fillStyle=D?'rgba(0,0,0,.2)':'rgba(80,40,10,.22)';rr(c,bx+1,by-bh,8,bh,4);c.fill();
  if(!D){c.fillStyle=hot?'#7c8494':'#7a4a22';for(let r=0;r<3;r++)for(let i=0;i<3;i++){ell(c,bx-5+i*5,by-bh+7+r*10,.9,.9);c.fill()}}else{drawSkull(c,bx,by-bh+10,.42);zeye(c,bx+1.4,by-bh+9.4,.6)}
  const fl=.7+.3*Math.sin(t*9)*Math.sin(t*3.3);rr(c,bx-5,by-11,10,8,2);fs(c,'#1b1020',OUT,1.2);c.fillStyle=D?`rgba(120,255,120,${.7*fl})`:`rgba(255,${130+fl*80|0},40,${.85*fl})`;rr(c,bx-3.6,by-9.6,7.2,5.4,1.4);c.fill();glow(c,bx,by-7,14,D?'120,255,120':'255,150,50',.5*fl);
  if(hot&&!D){for(let i=0;i<3;i++)line(c,bx-3+i*3,by-bh+4,bx-3+i*3,by-bh+bh*.55,'rgba(255,140,50,.75)',1.2)}
  const chx=bx-2,chy=by-bh;rr(c,chx-2.6,chy-24,5.2,25,1.5);fs(c,D?BONE2:hot?dark:'#4d566b',OUT,1.3);rr(c,chx-4.4,chy-27,8.8,4,1.3);fs(c,D?BONE:hot?'#2a2228':'#3a3540',OUT,1.2);
  const puffs=3+Math.round(fire*3);for(let i=0;i<puffs;i++){const u=((t*(hot?.9:.6)+i/puffs)%1);c.fillStyle=D?`rgba(60,90,50,${.45*(1-u)})`:hot?`rgba(60,50,55,${.55*(1-u)})`:`rgba(235,235,240,${.6*(1-u)})`;ell(c,chx+Math.sin(u*4+i)*3+u*8,chy-30-u*30,3+u*7,2.6+u*5);c.fill();
    if(hot&&i%2===0){c.fillStyle=`rgba(255,${150+i*20},60,${1-u})`;ell(c,chx+Math.sin(u*9+i*2)*6,chy-28-u*40,1.2,1.2);c.fill()}}
  line(c,bx+8,by-bh*.6,legX(-1,by-bh*.6,b0)+1,by-bh*.6-6,OUT,4.2);line(c,bx+8,by-bh*.6,legX(-1,by-bh*.6,b0)+1,by-bh*.6-6,D?BONE2:hot?'#5d6678':'#b8863a',2.4);
  /* the flywheel, bolted to the right leg, with a belt up to the crown */
  const fx_=legX(1,hy-40,b0)+7,fy=hy-40,fr=l===2?9:10.5;c.save();c.translate(fx_,fy);ell(c,0,0,fr,fr);fs(c,D?BONE2:hot?'#3a3540':'#7c5228',OUT,1.6);ell(c,0,0,fr-2.8,fr-2.8);fs(c,D?'#2a2228':hot?'#2a2228':'#5b3a22',null);c.rotate(spin);
    for(let i=0;i<(D?5:6);i++){c.rotate(TAU/(D?5:6));line(c,0,0,fr-2,0,OUT,2.6);line(c,0,0,fr-2,0,D?BONE:hot?'#7c8494':'#b57d47',1.3)}ell(c,0,0,2.2,2.2);fs(c,D?BONE:'#c5ccd8',OUT,1);c.restore();
  if(hot&&!D){c.strokeStyle='rgba(255,130,50,.6)';c.lineWidth=1.2;c.beginPath();c.arc(fx_,fy,fr-1.2,spin,spin+1.2);c.stroke()}
  c.strokeStyle=D?'#c2545a':'#3a2a1c';c.lineWidth=1.3;c.beginPath();c.moveTo(fx_,fy-fr);c.lineTo(4,cy+5);c.stroke();
  const lv=bite>.2?-.9:.3+Math.sin(t*1.4)*.08,px=fx_+2,py=hy+2,hx=px+Math.cos(lv-Math.PI/2)*12,hy3=py+Math.sin(lv-Math.PI/2)*12;line(c,px,py,hx,hy3,OUT,3);line(c,px,py,hx,hy3,D?BONE:'#b3bbc7',1.4);ell(c,hx,hy3,1.8,1.8);fs(c,'#c8443a',OUT,.9);
  delveMiner(c,32,hy+8,.6,hx,hy3,t,D,hot);
  /* a pennant on the crown: crossed picks (a red rag in the dark) */
  line(c,-8-l,cy-4,-8-l,cy-20,OUT,2.2);line(c,-8-l,cy-4,-8-l,cy-20,D?BONE2:'#5b3a22',1.1);flag(c,-8-l,cy-20,t,D?'#5e0a0e':hot?'#8e2b22':'#2f4a3e',14,8);
  if(!D){c.strokeStyle='#e2b84d';c.lineWidth=1;c.beginPath();c.moveTo(-6-l,cy-18);c.lineTo(1-l,cy-13);c.moveTo(1-l,cy-18);c.lineTo(-6-l,cy-13);c.stroke()}
  if(D)drip(c,-legX(1,hy-30,b0)+1,hy-28,6,1.2)}

/* the Crusher: a stone floor with an anvil plate, two pillars under a lintel, an iron screw down the middle.
   The block rides the screw like a nut on a bolt, so its turn follows its height (two turns top to bottom): fast spin down, slow wind up.
   The block is a cube seen turning (each side a parallelogram with its carving).
   q.lift 1 up .. 0 down, q.drop the fall (1 let go .. 0 landed), q.slam = landing dust (moved by crushMove in 043-twins.js).
   Ability pieces stand on the lintel's left end and by the right pillar (0505l-abilart.js) */
const CRU={W:17,H:36,SQ:.34,UP:-47,DN:-10,TURNS:2};
/* the screw from y0 down to y1, its thread cut every 5 at fixed heights (so a stretch of it drawn again lines up); a spine of vertebrae in the dark */
function cruScrew(c,y0,y1,D){if(y1-y0<1)return;
  if(D){rr(c,-2.4,y0,4.8,y1-y0,1.6);fs(c,BONE2,OUT,1.2);for(let y=Math.ceil((y0+2)/6)*6;y<y1-1;y+=6){ell(c,0,y,4.8,2.5);fs(c,BONE,OUT,1.1);line(c,-4,y,-6.6,y-1.6,OUT,1.4)}return}
  rr(c,-4,y0,8,y1-y0,1.5);fs(c,'#7d879a',OUT,1.4);c.save();c.beginPath();c.rect(-4,y0,8,y1-y0);c.clip();
  c.beginPath();for(let y=Math.ceil(y0/5)*5-5;y<y1+5;y+=5){c.moveTo(-4,y+1.6);c.lineTo(4,y-1.6)}c.strokeStyle='#3d4250';c.lineWidth=1.5;c.stroke();
  c.beginPath();for(let y=Math.ceil(y0/5)*5-5;y<y1+5;y+=5){c.moveTo(-3.4,y-.2);c.lineTo(3.4,y-2.8)}c.strokeStyle='rgba(255,255,255,.45)';c.lineWidth=1;c.stroke();
  c.fillStyle='rgba(20,15,40,.28)';c.fillRect(1.6,y0,2.4,y1-y0);c.restore()}
/* a pillar of dressed stone centred on x, from the floor up to the lintel */
function cruPillar(c,x,D){const st=D?'#4a4450':'#9d9aa8',st2=D?'#3a3540':'#83808f',mor=D?'rgba(10,5,15,.45)':'rgba(43,33,48,.4)';
  rr(c,x-10,-17,20,9,2.5);fs(c,st2,OUT,1.5);
  rr(c,x-7.5,-91,15,76,1.5);fs(c,st,OUT,1.7);c.fillStyle='rgba(30,25,45,.22)';c.fillRect(x+2.5,-90,4.6,74);c.fillStyle='rgba(255,255,255,.18)';c.fillRect(x-6.5,-90,2,74);
  c.strokeStyle=mor;c.lineWidth=1.2;c.beginPath();let r=0;for(let y=-27;y>-90;y-=12.6,r++){c.moveTo(x-7.5,y);c.lineTo(x+7.5,y);const j=x+(r%2?-2.5:3);c.moveTo(j,y);c.lineTo(j,y+12.6)}c.stroke();
  for(const y of[-22,-80]){rr(c,x-8.6,y-2.2,17.2,4.4,1.2);fs(c,D?'#2a2630':IRON,OUT,1);c.fillStyle=D?'#7a6a62':'#c5ccd8';for(const s of[-1,1]){ell(c,x+s*5,y,.9,.9);c.fill()}}
  if(D){drip(c,x-3,-80,7,1.3);drip(c,x+4,-22,4,1.1)}}
/* the still frame: the floor and its plate, the pillars, the lintel and its housing, the screw */
function cruFrame(c,D){const top=D?'#3e3946':'#a19fac',side=D?'#2c2833':'#7b7887';
  c.beginPath();c.moveTo(-44,-10);c.lineTo(-44,-2);c.ellipse(0,-2,44,14,0,Math.PI,0,true);c.lineTo(44,-10);c.closePath();fs(c,side,OUT,1.6);
  c.strokeStyle=D?'rgba(0,0,0,.4)':'rgba(43,33,48,.38)';c.lineWidth=1.2;c.beginPath();for(const a of[.55,.95,1.3,1.84,2.19,2.59]){const x=Math.cos(a)*44,y=Math.sin(a)*14;c.moveTo(x,y-10);c.lineTo(x,y-2)}c.stroke();
  ell(c,0,-10,44,14);fs(c,top,OUT,1.6);ell(c,0,-10.5,43,13);c.strokeStyle='rgba(255,255,255,.18)';c.lineWidth=1.2;c.stroke();
  c.strokeStyle=D?'rgba(0,0,0,.35)':'rgba(43,33,48,.3)';c.lineWidth=1.1;c.beginPath();for(let i=0;i<10;i++){const a=i*TAU/10+.3;c.moveTo(Math.cos(a)*30,-10+Math.sin(a)*10.2);c.lineTo(Math.cos(a)*43,-10+Math.sin(a)*13.4)}c.stroke();
  /* the anvil plate the block lands on: dented iron, riveted round (a slab stained with blood in the dark) */
  ell(c,0,-10,28,9.5);fs(c,D?'#2a2228':'#5d6474',OUT,1.5);ell(c,0,-9.4,23,7.4);c.fillStyle=D?'rgba(110,10,16,.55)':'rgba(30,30,50,.25)';c.fill();
  c.fillStyle=D?'#6d6a74':'#a9b1bd';for(let i=0;i<12;i++){const a=i*TAU/12;ell(c,Math.cos(a)*25.5,-10+Math.sin(a)*8.4,1,.8);c.fill()}
  c.strokeStyle=D?'rgba(0,0,0,.5)':'rgba(25,22,35,.5)';c.lineWidth=1.1;c.beginPath();c.moveTo(-14,-11);c.lineTo(-8,-8);c.lineTo(-10,-5);c.moveTo(9,-13);c.lineTo(13,-9);c.lineTo(18,-10);c.stroke();
  for(const s of[-1,1])cruPillar(c,s*34.5,D);
  /* the lintel: three great stones, a darker underside, iron caps at the ends; the housing the screw hangs from */
  rr(c,-48,-106,96,13,3);fs(c,D?'#4a4450':'#918e9c',OUT,1.8);c.fillStyle='rgba(30,25,45,.25)';c.fillRect(-47,-96.4,94,3.2);c.fillStyle='rgba(255,255,255,.2)';c.fillRect(-46,-104.6,92,2.4);
  c.strokeStyle=D?'rgba(0,0,0,.45)':'rgba(43,33,48,.4)';c.lineWidth=1.2;c.beginPath();c.moveTo(-25,-106);c.lineTo(-25,-93);c.moveTo(25,-106);c.lineTo(25,-93);c.stroke();
  for(const s of[-1,1]){rr(c,s*48-(s>0?5:0),-107,5,15,1.5);fs(c,D?'#2a2630':IRON,OUT,1.1)}
  rr(c,-9.5,-111,19,20,3);fs(c,D?'#2a2630':IRON,OUT,1.6);c.fillStyle='rgba(255,255,255,.16)';c.fillRect(-8,-109.5,3,17);
  c.fillStyle=D?'#7a6a62':'#c5ccd8';for(const p of[[-6,-107.5],[6,-107.5],[-6,-94.5],[6,-94.5]]){ell(c,p[0],p[1],1.1,1.1);c.fill()}
  ell(c,0,-90.6,6.5,2.4);fs(c,D?BONE2:'#d19a3e',OUT,1.2);
  if(D){drawSkull(c,0,-101,.62);for(const x of[-33,-15,17,40])drip(c,x,-93,4+(x&3)*1.5,1.2)}
  else{ell(c,0,-112,6,2.6);fs(c,'#d19a3e',OUT,1.2);c.strokeStyle='#e2b84d';c.lineWidth=1.3;c.beginPath();c.moveTo(-4.5,-104);c.lineTo(4.5,-96);c.moveTo(4.5,-104);c.lineTo(-4.5,-96);c.stroke()}
  cruScrew(c,-91,-9,D)}
/* one side of the block, in its own frame scaled to 30 x 30: u across (-15 .. 15), v down from its top edge (0 .. 30); k which side (0 the face) */
function cruSide(c,k,D,fire){const W=15,H=30,band=D?'#3a3540':IRON,riv=D?'#7a6a62':'#c5ccd8';
  c.fillStyle='rgba(255,255,255,.2)';c.fillRect(-W+2,1,W*2-4,2.4);
  if(k===0){if(D){drawSkull(c,0,12,.95);zeye(c,-3.4,10.6,1.1);zeye(c,3.4,10.6,1.1)}
    else{/* a dwarf's scowling face cut into the stone */
      c.beginPath();c.moveTo(-11,7.5);c.quadraticCurveTo(-6,4.6,-1.4,8.6);c.moveTo(11,7.5);c.quadraticCurveTo(6,4.6,1.4,8.6);c.strokeStyle=OUT;c.lineWidth=2.4;c.stroke();
      for(const s of[-1,1]){ell(c,s*6,10.8,2.7,1.9);c.fillStyle='#2b2130';c.fill();c.fillStyle=fire>.2?'rgba(255,200,90,.95)':'rgba(255,220,140,.5)';ell(c,s*6,10.8,1.1,.8);c.fill()}
      poly(c,[-2.2,10,2.2,10,3.4,15.6,-3.4,15.6]);fs(c,'#b3b0bc',OUT,1.1);
      c.strokeStyle='rgba(43,33,48,.62)';c.lineWidth=1.2;c.beginPath();c.moveTo(-7,17.6);c.lineTo(7,17.6);for(let i=-2;i<=2;i++){c.moveTo(i*3.2,18);c.lineTo(i*3.7,H-6.5)}c.stroke()}}
  else if(D){/* crossed bones */for(const s of[-1,1]){line(c,-8*s,7,8*s,21,OUT,4);line(c,-8*s,7,8*s,21,BONE,2.2);for(const p of[[-8*s,7],[8*s,21]]){ell(c,p[0],p[1],2,1.6);fs(c,BONE,OUT,.9)}}}
  else if(k===2){/* a hammer */rr(c,-1.6,8,3.2,15,1);fs(c,'#8c5c30',OUT,1.1);rr(c,-7,5,14,6,1.4);fs(c,'#7d879a',OUT,1.2)}
  else{/* a rune: a diamond with a dot in it, cut deep */c.beginPath();c.moveTo(0,5);c.lineTo(8,13.5);c.lineTo(0,22);c.lineTo(-8,13.5);c.closePath();c.strokeStyle=OUT;c.lineWidth=2.2;c.stroke();
    c.strokeStyle='rgba(255,255,255,.3)';c.lineWidth=1;c.beginPath();c.moveTo(-7,14.5);c.lineTo(0,21.4);c.stroke();ell(c,0,13.5,1.8,1.8);c.fillStyle=OUT;c.fill()}
  /* iron at its corners and an iron shoe along its foot */
  c.fillStyle=band;c.fillRect(-W,0,2.8,H);c.fillRect(W-2.8,0,2.8,H);c.fillRect(-W,H-5,W*2,5);
  c.fillStyle=riv;for(let i=0;i<4;i++){ell(c,-W+5+i*(W*2-10)/3,H-2.5,.9,.9);c.fill()}for(const s of[-1,1])for(const v of[4,H-9]){ell(c,s*(W-1.4),v,.7,.7);c.fill()}
  c.strokeStyle=OUT;c.lineWidth=1;c.beginPath();c.moveTo(-W,H-5);c.lineTo(W,H-5);c.moveTo(-W+2.8,0);c.lineTo(-W+2.8,H-5);c.moveTo(W-2.8,0);c.lineTo(W-2.8,H-5);c.stroke()}
/* the block turned by a, its foot's centre at (0,bb); spd 0..1 how fast it spins (speed lines) */
function cruBlock(c,a,bb,D,fire,spd){const W=CRU.W,H=CRU.H,SQ=CRU.SQ,R=W*Math.SQRT2,bt=bb-H,P=[];
  for(let i=0;i<4;i++){const g=a-Math.PI/4+i*Math.PI/2;P.push([R*Math.sin(g),R*Math.cos(g)*SQ])}
  const vis=[];for(let k=0;k<4;k++){const n=a+k*Math.PI/2;if(Math.cos(n)>.02)vis.push([k,n,P[k],P[(k+1)%4]])}
  const top=()=>{c.beginPath();c.moveTo(P[0][0],bt+P[0][1]);for(let i=1;i<4;i++)c.lineTo(P[i][0],bt+P[i][1]);c.closePath()},
    side=q=>{c.beginPath();c.moveTo(q[2][0],bt+q[2][1]);c.lineTo(q[3][0],bt+q[3][1]);c.lineTo(q[3][0],bb+q[3][1]);c.lineTo(q[2][0],bb+q[2][1]);c.closePath()};
  c.lineJoin='round';c.strokeStyle=OUT;c.lineWidth=3.6;top();c.stroke();for(const q of vis){side(q);c.stroke()}
  const st=D?'#6d6a74':'#9a97a3';
  for(const q of vis){side(q);c.fillStyle=st;c.fill();
    c.save();c.transform((q[3][0]-q[2][0])/(2*W),(q[3][1]-q[2][1])/(2*W),0,1,(q[2][0]+q[3][0])/2,bt+(q[2][1]+q[3][1])/2);c.scale(W/15,H/30);cruSide(c,q[0],D,fire);c.restore();
    const lit=Math.cos(q[1]+.6);side(q);c.fillStyle=`rgba(30,25,45,${clamp(.3-.32*lit,0,.5).toFixed(3)})`;c.fill();c.strokeStyle=OUT;c.lineWidth=1.3;c.stroke()}
  top();c.fillStyle=D?'#7a7680':'#b3b0bc';c.fill();c.strokeStyle=OUT;c.lineWidth=1.3;c.stroke();
  c.save();top();c.clip();c.strokeStyle=D?'#3a3540':IRON;c.lineWidth=2.6;top();c.stroke();c.restore();
  if(D)for(const q of vis)if(q[0]!==0){drip(c,(q[2][0]+q[3][0])/2,bb+(q[2][1]+q[3][1])/2-1,4,1.2)}
  /* speed lines: it whirls round the screw and falls */
  if(spd>.05){c.save();c.lineCap='round';const w=R+4;for(const v of[.3,.68]){const y=bt+H*v;c.strokeStyle=`rgba(255,255,255,${(.7*spd).toFixed(3)})`;c.lineWidth=2;c.beginPath();c.ellipse(0,y,w,w*SQ,0,.25,Math.PI-.25);c.stroke()}
    c.strokeStyle=D?`rgba(255,120,110,${(.45*spd).toFixed(3)})`:`rgba(255,250,235,${(.55*spd).toFixed(3)})`;c.lineWidth=1.6;c.beginPath();for(const x of[-12,-4,5,12]){c.moveTo(x,bt-6-Math.abs(x)*.2);c.lineTo(x,bt-6-Math.abs(x)*.2-10-spd*10)}c.stroke();c.restore()}
  return bt}
function crusherArt(c,st,D){const t=st.t,q=st.q||{},fire=st.fire||0,lift=q.lift!=null?q.lift:clamp(1-fire*1.4,0,1),slam=q.slam!=null?q.slam:fire,drop=q.drop>0?q.drop:0;
  tw_still(c,'frame',c=>cruFrame(c,D));
  const bb=lerp(CRU.DN,CRU.UP,lift),shake=slam>.6?Math.sin(t*80)*(slam-.6)*3:0,a=(1-lift)*TAU*CRU.TURNS,spd=drop>0?Math.min(1,(1-drop)*1.6+.25):0;
  /* the block's shadow on the plate, darker as it comes down */
  c.fillStyle=`rgba(20,15,35,${(.12+.3*(1-lift)).toFixed(3)})`;ell(c,0,-9.5,21+lift*4,7+lift*1.4);c.fill();
  c.save();c.translate(shake,0);const bt=cruBlock(c,a,bb,D,fire,spd);
  /* the collar on its top that runs on the thread, its studs turning with it, and the screw coming out of it */
  ell(c,0,bt,7,2.8);fs(c,D?BONE2:'#d19a3e',OUT,1.2);c.restore();
  cruScrew(c,-91,bt-.5,D);
  c.save();c.translate(shake,0);c.beginPath();c.ellipse(0,bt,7,2.8,0,0,Math.PI);c.lineTo(-7,bt);c.closePath();fs(c,D?BONE2:'#d19a3e',OUT,1.2);
  c.fillStyle=D?'#5a4a44':'#7a4a22';for(let i=0;i<4;i++){const g=a+i*Math.PI/2+.4;if(Math.cos(g)>0){ell(c,Math.sin(g)*5.6,bt+Math.cos(g)*1.6,1,.8);c.fill()}}c.restore();
  /* a pennant on the lintel's right end: crossed picks (a red rag in the dark) */
  line(c,43,-106,43,-127,OUT,2.4);line(c,43,-106,43,-127,D?BONE2:'#5b3a22',1.2);flag(c,43,-127,t,D?'#5e0a0e':'#2f4a3e',14,8);
  if(!D){c.strokeStyle='#e2b84d';c.lineWidth=1;c.beginPath();c.moveTo(46,-125);c.lineTo(52,-120);c.moveTo(52,-125);c.lineTo(46,-120);c.stroke()}
  /* the landing: dust bursting out from under it */
  if(slam>0){const u=1-slam;for(let i=0;i<9;i++){const g=i*TAU/9+.3,r=23+u*30;c.fillStyle=D?`rgba(70,40,45,${(.55*slam).toFixed(3)})`:`rgba(200,185,160,${(.6*slam).toFixed(3)})`;ell(c,Math.cos(g)*r,-6+Math.sin(g)*r*.36-u*6,6+u*8,4+u*5);c.fill()}}}

TOWER_ART.flail=(c,l,st)=>l>=3&&st.br==='b'?crusherArt(c,st,false):delveRig(c,l,st,false);
DTOWER_ART.flail=(c,l,st)=>l>=3&&st.br==='b'?crusherArt(c,st,true):delveRig(c,l,st,true);
