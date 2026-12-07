/* ================= the world map: a King's Road you can pan and zoom =================
   A world of MW x MH (2400 x 1350). The five roads' 1280 x 720 layout sits inside it 1.5 times larger at (240, 135); MCORE turns those coordinates
   into world ones. NODES and MAPROAD are where a new stop is added.
   The view (WMAP.cam: x, y = the world point at the top left, z = zoom) pans by dragging (with a little glide), zooms with the wheel, a pinch or the
   two buttons, from the whole world (z = W/MW) to 1.7. The stops' buttons follow the view (place).
   The ground, water, roads, fields, villages and the northern range are painted once (paint) at a scale that keeps the canvas near eight million
   pixels at most; everything else is drawn each frame, only what is in view. */
const MW=2400,MH=1350,MCX=240,MCY=135,MSC=1.5,MCORE=(x,y)=>[MCX+x*MSC,MCY+y*MSC];
const MAPROAD=[[-30,600],[110,580],[240,500],[380,400],[520,340],[660,400],[790,470],[920,400],[1040,300],[1150,225],[1240,175]].map(p=>MCORE(p[0],p[1]));
const MAPPATH=buildPath(MAPROAD);
/* every stop is placed on the road itself, at an even share of its length */
const NODE_F=[.17,.335,.5,.68,.86],NODES=NODE_F.map(f=>{const o={};pathAt(MAPPATH,MAPPATH.len*f,o);return[Math.round(o.x),Math.round(o.y)]});
const WMAP=(()=>{
const RIVER=buildPath([[170,-20],[135,140],[180,300],[125,470],[140,620],[100,750]].map(p=>MCORE(p[0],p[1]))),
  RIVER2=buildPath([[1600,40],[1566,240],[1606,440],[1526,640],[1566,820],[1530,1050]]),
  ROADW=buildPath([[30,1150],[90,1100],[150,1060],[MAPROAD[0][0],MAPROAD[0][1]]]),
  PONDS=[[385,590,60,'fen'],[420,210,46,'fen'],[610,600,52,'dunes'],[860,640,62,'frost'],[1120,545,58,'ash']].map(q=>{const p=MCORE(q[0],q[1]);return[p[0],p[1],q[2]*MSC,q[3]]}),
  CASTLE=MCORE(78,575),VOLC=MCORE(1200,205),STONE=[172,1086],FOES=['gnaw','brute','gnaw','skirm','gnaw','shield','gnaw','gnaw','brute'];
const coast=x=>x<1480?1240+24*Math.sin(x*.0062+1)+12*Math.sin(x*.019):coast(1479.9)+(x-1480)*1.5;
const BX=[562,915,1290,1627];   /* where one country turns into the next (215, 450, 700, 925 before MCORE) */
const themeAt=(x,R)=>{const j=x+(R?(R()-.5)*105:0);return j<652?'vale':j<1005?'fen':j<1380?'dunes':j<1717?'frost':'ash'};
const VILL=[{x:120,y:700,n:7,k:'vale'},{x:110,y:1010,n:6,k:'vale'},{x:330,y:780,n:6,k:'vale'},{x:690,y:1120,n:6,k:'fen'},{x:1290,y:500,n:7,k:'dunes'},{x:1640,y:960,n:6,k:'frost'},{x:1790,y:850,n:6,k:'ash'},{x:540,y:1185,n:7,k:'vale'}];
const MILLS=[[150,830],[250,1180],[600,880]],SHEEP=[[140,760],[250,900],[520,1010]],SHIPS=[{p:0,y:1300,s:1},{p:.45,y:1320,s:.85},{p:.75,y:1285,s:1.1}];
const M={base:document.createElement('canvas'),pk:0,dead:null,items:null,t:0,q:[],o:{},spr:new Map(),spk:0,alt:{},k:0,houses:[]};
const held=i=>DEAD?Save.data.dstars[i]>0:Save.data.stars[i][0]>0,open=i=>i===0||held(i-1)||held(i);
const wet=(x,y,m)=>{m=m||0;if(y>coast(x)-24-m)return true;for(const q of PONDS)if(d2(x,y*2,q[0],q[1]*2)<Math.pow(q[2]+18+m,2))return true;
  for(const P of[RIVER,RIVER2]){const a=P.pts;for(let i=0;i<a.length;i+=4)if(d2(a[i][0],a[i][1],x,y)<(34+m)*(34+m))return true}return false};
const nearRoad=(x,y)=>{let b=1e9;for(const P of[MAPPATH,ROADW]){const a=P.pts;for(let i=0;i<a.length;i+=3)b=Math.min(b,d2(a[i][0],a[i][1],x,y))}return Math.sqrt(b)};

/* ---------- a lighter map ----------
   The browser's GPU thread is the limit: walkers, the castle and the wagon drawn live are thousands of draws a frame. frame passes o.pics (the level's
   TPS) and o.kz: below Ultra the foes use the horde's ready poses (sprArt, as in battle), and the heroes, the castle and the wagon are pictures redrawn
   TPS times a second and stamped each frame on whole pixels (mpic, like stamp in 04-game.js). What is out of view is not drawn, and the map's glows
   are one cached picture each (this glow hides the global one inside the map). Ultra keeps its walkers live. */
const GLW=new Map();
const glow=(c,x,y,r,rgb,a)=>{if(NOGLOW||r<=0)return;let s=GLW.get(rgb);if(!s){s=document.createElement('canvas');s.width=s.height=128;const x2=s.getContext('2d'),g=x2.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,`rgba(${rgb},1)`);g.addColorStop(1,`rgba(${rgb},0)`);x2.fillStyle=g;x2.fillRect(0,0,128,128);GLW.set(rgb,s)}
  const ga=c.globalAlpha,op=c.globalCompositeOperation;c.globalAlpha=ga*clamp(a,0,1);c.globalCompositeOperation='lighter';c.drawImage(s,x-r,y-r,r*2,r*2);c.globalAlpha=ga;c.globalCompositeOperation=op};
/* a picture's reach round its foot, in world units: measured once by drawing it a few times on a spare canvas, made even left and right (it may face either way) */
const PBOX=new Map(),PICS=new Map(),HPIC={};
function mbox(id,fn,ph){let b=PBOX.get(id);if(b)return b;const S=800,O=[400,600],cv=document.createElement('canvas');cv.width=cv.height=S;const x=cv.getContext('2d',{willReadFrequently:true});
  for(const tt of[0,.7,1.9,3.1,4.6,6.2]){x.setTransform(1,0,0,1,O[0],O[1]);x.save();try{fn(x,tt,ph)}finally{x.restore()}}
  const im=x.getImageData(0,0,S,S).data;let x0=S,y0=S,x1=0,y1=0;for(let y=0;y<S;y+=2)for(let xx=0;xx<S;xx+=2)if(im[(y*S+xx)*4+3]>4){if(xx<x0)x0=xx;if(xx>x1)x1=xx;if(y<y0)y0=y;if(y>y1)y1=y}
  const m=14,sx=Math.max(O[0]-x0,x1-O[0]);b=x1<x0?{l:80,u:160,r:80,d:30}:{l:sx+m,r:sx+m,u:O[1]-y0+m,d:Math.max(0,y1-O[1])+m};PBOX.set(id,b);return b}
/* fn(c,t,ph) drawn with its foot at (x,y); key names the look (drawn again at once when it changes), drawn again o.pics/slow times a second (the castle, whose
   flags are all that moves, a third as often; the wagon half) */
function mpic(c,o,id,x,y,key,fn,ph,t,slow){const kz=o.kz,v=o.view,b=mbox(id,fn,ph),s=Math.min(kz,3),rate=o.pics/(slow||1);let P=PICS.get(id);if(!P)PICS.set(id,P={cv:document.createElement('canvas'),at:t-Math.random()/rate});
  if(P.key!==key||Math.abs(P.s-s)>s*.02||t-P.at>=1/rate||t<P.at){const L=Math.ceil(b.l*s),T=Math.ceil(b.u*s),w=L+Math.ceil(b.r*s),h=T+Math.ceil(b.d*s),cv=P.cv;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
    const g=P.g||(P.g=cv.getContext('2d',{willReadFrequently:true}));g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.clearRect(0,0,w,h);g.setTransform(s,0,0,s,L,T);g.lineCap=c.lineCap;g.lineJoin=c.lineJoin;
    g.save();try{fn(g,t,ph)}finally{g.restore()}if(t-P.at>=1/rate||t<P.at)P.at=t;Object.assign(P,{s,L,T,w,h,key})}
  const f=kz/P.s;c.drawImage(P.cv,v[0]+(Math.round((x-v[0])*kz)-P.L*f)/kz,v[1]+(Math.round((y-v[1])*kz)-P.T*f)/kz,P.w/P.s,P.h/P.s)}
/* a foe in one of the horde's ready poses: the larger set when the map is zoomed past what the smaller one holds sharp (sprArt reads CAM.z to choose) */
function foePose(c,o,key,walk,t,e,sc){const z0=CAM.z,s0=SPR_ON,def=EDEF(key);CAM.z=1.2*((def&&def.sc)||1)>=sc*o.kz/(World.k||1)*.95?1:1.7;SPR_ON=true;
  try{EART(key)(c,walk,0,t,e)}finally{SPR_ON=s0;CAM.z=z0}}
const castlePic=(c,t)=>{c.scale(1.9,1.9);for(const dx of[-32,32]){c.save();c.translate(dx,-6);c.scale(.8,.8);drawTower(c,'bastion',2,{t,fire:0});c.restore()}drawTower(c,'bastion',3,{t,fire:0})};
const cartPic=(c,t,f)=>{c.scale(.36*f,.36);c.fillStyle='rgba(20,20,45,.3)';ell(c,0,4,90,14);c.fill();c.save();c.translate(-60,0);STORY_ART.kit.wagon(c,t*3,t);c.restore();c.save();c.translate(40,0);STORY_ART.kit.horse(c,t*6,t);c.restore()};
const heroPic=k=>(c,t,ph)=>{c.fillStyle='rgba(20,20,45,.25)';ell(c,0,1,13,5);c.fill();c.scale(ph.f*.92,.92);HERO_ART[k](c,ph.w,0,t)};

/* ---------- small pictures that only the map needs ---------- */
function house(c,x,y,s,k,dead,R){c.save();c.translate(x,y);c.scale(s,s);const C=v=>dead?deadCol(v):v;c.fillStyle='rgba(20,20,45,.25)';ell(c,1,1,11,3.5);c.fill();
  if(dead){rr(c,-8,-10,16,10,1);fs(c,C('#8a7a6a'),OUT,1.4);c.fillStyle='#1a0d10';c.beginPath();c.moveTo(-9,-10);c.lineTo(-3,-17);c.lineTo(1,-12);c.lineTo(5,-16);c.lineTo(9,-10);c.closePath();c.fill();c.strokeStyle=OUT;c.lineWidth=1.2;c.stroke();rr(c,-2,-6,4,6,1);c.fillStyle='#050203';c.fill();c.restore();return}
  if(k==='dunes'){rr(c,-8,-11,16,11,2);fs(c,'#e2b57a',OUT,1.4);c.beginPath();c.arc(3,-11,5,Math.PI,0);fs(c,'#f0d2a0',OUT,1.3);rr(c,-6,-6,4,6,2);c.fillStyle='#6a4a2a';c.fill()}
  else if(k==='frost'){rr(c,-8,-9,16,9,1);fs(c,'#8a5a34',OUT,1.4);c.strokeStyle='rgba(50,25,10,.5)';c.lineWidth=1;c.beginPath();c.moveTo(-8,-6);c.lineTo(8,-6);c.moveTo(-8,-3);c.lineTo(8,-3);c.stroke();poly(c,[-10,-8,0,-17,10,-8]);fs(c,'#f4f8fc',OUT,1.4);rr(c,-2,-6,4,6,1);c.fillStyle='#ffd27a';c.fill()}
  else if(k==='fen'){line(c,-6,0,-6,-5,'#5a3a24',2);line(c,6,0,6,-5,'#5a3a24',2);rr(c,-8,-13,16,8,1);fs(c,'#8a6a44',OUT,1.4);poly(c,[-10,-12,0,-20,10,-12]);fs(c,'#b89a5a',OUT,1.4)}
  else if(k==='ash'){rr(c,-8,-9,16,9,1);fs(c,'#5a5058',OUT,1.4);c.fillStyle='#2a2228';c.beginPath();c.moveTo(-9,-9);c.lineTo(-4,-15);c.lineTo(2,-11);c.lineTo(9,-9);c.closePath();c.fill();c.fillStyle='#ff8a3a';ell(c,3,-4,1.6,1.6);c.fill()}
  else{rr(c,-8,-10,16,10,1);fs(c,'#efe2c4',OUT,1.4);poly(c,[-10,-9,0,-18,10,-9]);fs(c,R()<.5?'#c4503a':'#b0603e',OUT,1.4);rr(c,-2,-6,4,6,1);c.fillStyle='#6a4428';c.fill();c.fillStyle='#5a7ab0';c.fillRect(3,-8,3,3)}
  c.restore()}
function peak(c,x,y,s,snow,dark,R){c.save();c.translate(x,y);c.scale(s,s);const h=60+R()*40,w=46+R()*24,ax=(R()-.5)*w*.25;
  c.fillStyle='rgba(20,20,45,.2)';ell(c,6,2,w*.9,10);c.fill();
  const body=()=>{c.beginPath();c.moveTo(-w,0);c.quadraticCurveTo(-w*.5,-h*.42,ax-w*.08,-h*.95);c.quadraticCurveTo(ax,-h*1.03,ax+w*.1,-h*.93);c.quadraticCurveTo(w*.48,-h*.38,w,0);c.closePath()};
  const face=()=>{c.beginPath();c.moveTo(ax+w*.04,-h*.99);c.quadraticCurveTo(ax+w*.3,-h*.45,ax+w*.18,4);c.lineTo(w+6,4);c.lineTo(w+6,-h*1.1);c.closePath()};
  body();const g=c.createLinearGradient(-w,-h,w*.6,0);g.addColorStop(0,dark?'#5a5262':'#b8c0d2');g.addColorStop(.55,dark?'#3a3240':'#909ab0');g.addColorStop(1,dark?'#2a2430':'#707a94');c.fillStyle=g;c.fill();
  c.save();body();c.clip();face();c.fillStyle=dark?'rgba(0,0,0,.32)':'rgba(40,44,96,.26)';c.fill();
  if(snow){c.beginPath();c.moveTo(-w,-h*1.2);c.lineTo(w,-h*1.2);for(let k=0;k<=9;k++){const xx=w*.7-k*w*1.4/9;c.lineTo(xx,-h*.6+(k%2?h*.07:-h*.02)+Math.sin(k*1.7)*h*.03)}c.closePath();c.fillStyle=dark?'#76707e':'#f6f9fc';c.fill();face();c.fillStyle='rgba(110,130,190,.32)';c.fill()}
  c.strokeStyle=dark?'rgba(0,0,0,.25)':'rgba(40,40,80,.2)';c.lineWidth=1.3;for(let k=0;k<5;k++){const gx=(R()-.5)*w*1.2,gy=-h*(.25+R()*.35);c.beginPath();c.moveTo(gx,gy);c.quadraticCurveTo(gx+(R()-.5)*10,gy*.5,gx+(R()-.5)*14,0);c.stroke()}
  c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=1.6;c.beginPath();c.moveTo(-w*.8,-h*.12);c.quadraticCurveTo(-w*.45,-h*.42,ax-w*.08,-h*.93);c.stroke();
  c.restore();body();c.strokeStyle=OUT;c.lineWidth=2;c.stroke();c.restore()}
function sheep(c,x,y,t,i){const b=Math.abs(Math.sin(t*3+i))*1.2;c.fillStyle='rgba(20,20,45,.2)';ell(c,x,y+1,4,1.5);c.fill();ell(c,x,y-3-b,4.2,3);fs(c,'#f6f2e8',OUT,1);c.fillStyle='#3a3038';ell(c,x+3.4,y-4-b,1.6,1.5);c.fill()}
function ship(c,x,y,s,t,dead){c.save();c.translate(x,y+Math.sin(t*1.6+x)*1.4);c.scale(s,s);c.rotate(Math.sin(t*1.2+x)*.04);c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=1.4;c.beginPath();c.moveTo(-26,4);c.quadraticCurveTo(-36,6,-46,3);c.stroke();
  c.beginPath();c.moveTo(-18,0);c.lineTo(18,0);c.lineTo(12,8);c.lineTo(-14,8);c.closePath();fs(c,dead?'#2a1a18':'#7a4a28',OUT,1.6);line(c,0,0,0,-34,OUT,2.4);line(c,0,0,0,-34,'#5a3a24',1.4);
  if(dead){c.fillStyle='#4a3a3a';c.beginPath();c.moveTo(1,-32);c.lineTo(12,-24);c.lineTo(4,-20);c.lineTo(13,-12);c.lineTo(1,-8);c.closePath();c.fill()}
  else{c.beginPath();c.moveTo(1,-32);c.quadraticCurveTo(16,-20,1,-6);c.closePath();fs(c,'#f6efe0',OUT,1.4);c.beginPath();c.moveTo(-1,-28);c.quadraticCurveTo(-11,-18,-1,-8);c.closePath();fs(c,'#e8dcc4',OUT,1.2);flag(c,0,-34,t*1.4+x,'#c43a2e',9,5)}c.restore()}
function windmill(c,x,y,t,dead){c.save();c.translate(x,y);c.fillStyle='rgba(20,20,45,.22)';ell(c,2,1,12,4);c.fill();poly(c,[-8,0,-5,-30,5,-30,8,0]);fs(c,dead?'#5a5058':'#efe2c4',OUT,1.6);poly(c,[-7,-29,0,-38,7,-29]);fs(c,dead?'#2a2028':'#9a4a2e',OUT,1.4);
  c.translate(0,-30);c.rotate(dead?.5:t*1.1);for(let i=0;i<4;i++){c.rotate(TAU/4);if(dead&&i%2)continue;c.fillStyle=dead?'#4a4048':'#d9c79e';c.fillRect(1.5,-2.5,19,5);c.strokeStyle=OUT;c.lineWidth=1;c.strokeRect(1.5,-2.5,19,5)}c.fillStyle=OUT;ell(c,0,0,2,2);c.fill();c.restore()}
function lighthouse(c,x,y,t,dead){c.save();c.translate(x,y);c.fillStyle='rgba(20,20,45,.25)';ell(c,0,2,16,5);c.fill();ell(c,0,0,16,6);fs(c,'#6a6672',OUT,1.6);poly(c,[-7,0,-5,-44,5,-44,7,0]);fs(c,'#f4efe6',OUT,1.6);
  c.fillStyle=dead?'#4a0c10':'#c43a2e';c.fillRect(-6,-30,12,6);c.fillRect(-5.5,-14,11,6);rr(c,-6,-54,12,10,2);fs(c,dead?'#ff4a3a':'#ffe08a',OUT,1.6);poly(c,[-7,-54,0,-62,7,-54]);fs(c,'#3a3440',OUT,1.4);
  if(!NOGLOW){const a=t*1.4;c.save();c.globalCompositeOperation='lighter';c.fillStyle=dead?'rgba(255,40,30,.18)':'rgba(255,240,180,.16)';c.beginPath();c.moveTo(0,-49);c.lineTo(Math.cos(a-.12)*220,-49+Math.sin(a-.12)*70);c.lineTo(Math.cos(a+.12)*220,-49+Math.sin(a+.12)*70);c.closePath();c.fill();c.restore()}
  glow(c,0,-49,22,dead?'255,40,30':'255,230,150',.8);c.restore()}
function compass(c,x,y,dead){c.save();c.translate(x,y);c.globalAlpha=.8;c.strokeStyle=dead?'#c8a090':'#f4ecd0';c.fillStyle=dead?'rgba(60,10,14,.5)':'rgba(20,50,90,.35)';c.lineWidth=2;c.beginPath();c.arc(0,0,46,0,TAU);c.fill();c.stroke();c.beginPath();c.arc(0,0,38,0,TAU);c.stroke();
  for(let i=0;i<8;i++){const a=i/8*TAU-Math.PI/2,l=i%2?24:44;c.fillStyle=i%2?(dead?'#8a6a60':'#c8bca0'):(dead?'#e0c0b0':'#fff6d8');c.beginPath();c.moveTo(Math.cos(a)*l,Math.sin(a)*l);c.lineTo(Math.cos(a+.3)*7,Math.sin(a+.3)*7);c.lineTo(0,0);c.lineTo(Math.cos(a-.3)*7,Math.sin(a-.3)*7);c.closePath();c.fill()}
  c.fillStyle=dead?'#e8d0c0':'#fff6d8';c.font='700 15px "Grenze Gotisch",serif';c.textAlign='center';c.fillText('N',0,-50);c.restore()}

/* ---------- the painted world ---------- */
function paint(b,dead,pk){b.width=Math.round(MW*pk);b.height=Math.round(MH*pk);const c=b.getContext('2d');c.setTransform(pk,0,0,pk,0,0);c.lineJoin='round';c.lineCap='round';
  const d0=DEAD;DEAD=dead;try{
  const R=rng(77),T=dead?DTHEMES:THEMES,C=v=>dead?deadCol(v):v;
  const g=c.createLinearGradient(0,0,0,MH);g.addColorStop(0,T.vale.g0);g.addColorStop(1,T.vale.g1);c.fillStyle=g;c.fillRect(0,0,MW,MH);
  const BC=dead?['38,48,40','120,112,98','150,146,152','30,22,28']:['74,118,84','232,190,116','226,236,245','70,62,76'];
  BX.forEach((x,i)=>{const h=c.createLinearGradient(x,0,x+180,0);h.addColorStop(0,`rgba(${BC[i]},0)`);h.addColorStop(1,`rgba(${BC[i]},1)`);c.fillStyle=h;c.fillRect(x,0,MW,MH)});
  for(let i=0;i<1500;i++){const x=R()*MW,y=R()*MH,rx=36+R()*120,th=T[themeAt(x,R)];c.globalAlpha=.1+R()*.16;c.fillStyle=th.blot[(R()*4)|0];ell(c,x,y,rx,rx*(.35+R()*.3));c.fill()}c.globalAlpha=1;
  /* fields in the heartland */
  for(let i=0;i<70;i++){const x=R()*640,y=560+R()*660,w=50+R()*80,h=24+R()*30,a=(R()-.5)*.5;if(wet(x,y,20)||nearRoad(x,y)<60||d2(x,y,CASTLE[0],CASTLE[1])<150*150)continue;
    c.save();c.translate(x,y);c.rotate(a);c.globalAlpha=.75;c.fillStyle=C(['#e8c86a','#b2d468','#d7dc82','#cfa45a','#9acb5e'][(R()*5)|0]);c.fillRect(-w/2,-h/2,w,h);
    c.strokeStyle=C('rgba(90,110,50,.35)');c.lineWidth=1;for(let k=-w/2+4;k<w/2;k+=5){c.beginPath();c.moveTo(k,-h/2);c.lineTo(k,h/2);c.stroke()}c.globalAlpha=1;c.strokeStyle=C('#4e7a34');c.lineWidth=3;c.setLineDash([2,5]);c.strokeRect(-w/2,-h/2,w,h);c.setLineDash([]);c.restore()}
  /* the coast, the sea and the beach */
  c.beginPath();c.moveTo(-10,MH+10);for(let x=-10;x<=1640;x+=8)c.lineTo(x,coast(x));c.lineTo(1640,MH+10);c.closePath();
  c.strokeStyle=C('#e8d29a');c.lineWidth=34;c.stroke();const sg=c.createLinearGradient(0,1200,0,MH);sg.addColorStop(0,dead?'#6a1016':'#4fb4cf');sg.addColorStop(.35,dead?'#4a0a10':'#2f86c0');sg.addColorStop(1,dead?'#240408':'#1d5a98');c.fillStyle=sg;c.fill();
  c.strokeStyle=dead?'rgba(255,170,160,.35)':'rgba(255,255,255,.7)';c.lineWidth=2.4;c.beginPath();for(let x=-10;x<=1640;x+=8)x<0?c.moveTo(x,coast(x)+7):c.lineTo(x,coast(x)+7);c.stroke();
  for(let i=0;i<60;i++){const x=R()*1500,y=coast(x)+30+R()*90;if(y>MH)continue;c.strokeStyle=dead?'rgba(255,120,110,.18)':'rgba(255,255,255,.22)';c.lineWidth=1.6;c.beginPath();c.moveTo(x-10,y);c.quadraticCurveTo(x,y-4,x+10,y);c.stroke()}
  compass(c,150,1300,dead);
  /* rivers and lakes */
  strokeRoad(c,RIVER,45,T.vale.bank);strokeRoad(c,RIVER,33,T.vale.w0);strokeRoad(c,RIVER,16,T.vale.w1);
  strokeRoad(c,RIVER2,38,C('#9bb3c8'));strokeRoad(c,RIVER2,28,C('#cfe6f2'));strokeRoad(c,RIVER2,10,C('#f2fafd'));
  for(const q of PONDS){const x=q[0],y=q[1],r=q[2],th=T[q[3]];ell(c,x,y+3,r+12,r*.5+7);c.fillStyle=th.bank;c.fill();ell(c,x,y,r,r*.48);c.fillStyle=th.w0;c.fill();ell(c,x-6,y-4,r*.68,r*.3);c.fillStyle=th.w1;c.fill()}
  /* the roads */
  for(const P of[ROADW,MAPPATH]){strokeRoad(c,P,51,'rgba(40,30,20,.25)',4);strokeRoad(c,P,45,dead?'#1c1418':'#8a6a40');strokeRoad(c,P,34,dead?'#8f867c':'#e6cf9c');c.setLineDash([4,19]);strokeRoad(c,P,4,dead?'rgba(110,8,12,.7)':'rgba(110,70,30,.55)');c.setLineDash([])}
  /* a bridge where the road crosses the river, a jetty and piers at the harbour */
  {const o={};let best=1e9,bp=null;for(let i=0;i<RIVER.pts.length;i+=2){const p=RIVER.pts[i];for(const P of[MAPPATH,ROADW])for(let j=0;j<P.pts.length;j+=2){const d=d2(p[0],p[1],P.pts[j][0],P.pts[j][1]);if(d<best){best=d;bp=p}}}
    if(bp&&best<40*40){c.save();c.translate(bp[0],bp[1]);c.rotate(.12);rr(c,-30,-22,60,44,4);fs(c,C('#a8733f'),OUT,2.4);c.strokeStyle=C('rgba(60,30,10,.45)');c.lineWidth=1.6;c.beginPath();for(let x=-22;x<30;x+=8){c.moveTo(x,-22);c.lineTo(x,22)}c.stroke();
      for(const y of[-22,22]){line(c,-32,y,32,y,OUT,5);line(c,-32,y,32,y,C('#8a5a30'),2.6)}c.restore()}}
  for(const p of[[470,1238,70],[600,1236,90],[720,1234,60]]){rr(c,p[0]-5,p[1]-8,10,p[2],2);fs(c,C('#9a6a3a'),OUT,1.8);for(let y=p[1];y<p[1]+p[2];y+=12){line(c,p[0]-6,y,p[0]+6,y,C('rgba(60,30,10,.5)'),1.2)}}
  /* the northern range */
  const RP=rng(19);for(let x=-40;x<MW+60;x+=54+RP()*30){const th=themeAt(x),y=60+RP()*90+(x>2000?0:0);peak(c,x,y,.9+RP()*.6,th!=='ash'&&th!=='dunes'||RP()<.3,dead||th==='ash',RP)}
  for(let x=-20;x<MW+40;x+=60+RP()*40)peak(c,x,140+RP()*50,.6+RP()*.4,themeAt(x)==='frost'||RP()<.2,dead||themeAt(x)==='ash',RP);
  /* the villages */
  M.houses=[];const RH=rng(23);
  for(const v of VILL){for(let i=0;i<v.n;i++){const a=RH()*TAU,d=8+RH()*46,x=v.x+Math.cos(a)*d*1.3,y=v.y+Math.sin(a)*d*.7;if(wet(x,y)||nearRoad(x,y)<34)continue;M.houses.push([x,y,v.k])}}
  for(let i=0;i<16;i++){const a=RH()*TAU,d=110+RH()*90,x=CASTLE[0]+Math.cos(a)*d,y=CASTLE[1]+Math.sin(a)*d*.55-10;if(wet(x,y)||nearRoad(x,y)<36||y<CASTLE[1]-60)continue;M.houses.push([x,y,'vale'])}
  M.houses.sort((a,b)=>a[1]-b[1]);for(const h of M.houses)house(c,h[0],h[1],1.35,h[2],dead,RH);
  if(dead){const o={};for(let d=20;d<MAPPATH.len;d+=20+R()*50){pathAt(MAPPATH,d,o);const off=(R()-.5)*26;bloodPool(c,o.x-o.ty*off,o.y+o.tx*off,4+R()*10,R,.6)}for(let i=0;i<110;i++)bloodPool(c,R()*MW,140+R()*(MH-140),9+R()*24,R,.45)}
  }finally{DEAD=d0}}
function items(){if(M.items)return M.items;const R=rng(78),it=[],cell=60,grid=new Map(),key=(x,y)=>((x/cell)|0)+','+((y/cell)|0);let tries=0;
  const roomy=(x,y,r)=>{const cx=(x/cell)|0,cy=(y/cell)|0;for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const g=grid.get((cx+i)+','+(cy+j));if(g)for(const q of g)if(d2(q.x,q.y,x,y)<r*r)return false}return true};
  while(it.length<760&&tries++<26000){const x=R()*MW,y=200+R()*(MH-200);if(nearRoad(x,y)<50||wet(x,y,6))continue;if(d2(x,y,CASTLE[0],CASTLE[1])<230*230||d2(x,y,VOLC[0],VOLC[1])<190*190)continue;
    if(M.houses.some(h=>d2(h[0],h[1],x,y)<40*40))continue;if(MILLS.some(m=>d2(m[0],m[1],x,y)<40*40))continue;
    if(x<640&&y>560&&vnoise(x*.01,y*.01,3)<.55)continue;
    const set=DECOR_SETS[themeAt(x,R)];if(vnoise(x*.006,y*.006,5)<.42)continue;let r=R()*set.reduce((a,q)=>a+q[1],0),kd=set[0];for(const q of set){r-=q[1];if(r<=0){kd=q;break}}
    const sp=kd[4]*.85;if(!roomy(x,y,sp))continue;const d={x,y,fn:kd[0],s:.85+R()*.2,flip:R()<.5,sway:kd[3],ph:R()*TAU};it.push(d);const k=key(x,y);(grid.get(k)||grid.set(k,[]).get(k)).push(d)}
  it.push({x:CASTLE[0],y:CASTLE[1],castle:1},{x:VOLC[0],y:VOLC[1],volcano:1});for(const m of MILLS)it.push({x:m[0],y:m[1],mill:1});it.push({x:650,y:1268,light:1},{x:STONE[0],y:STONE[1],stone:1});
  return M.items=it}
/* scenery sprites for the map, painted at the map's own scale */
function spr(fn){let s=M.spr.get(fn);if(!s){s=document.createElement('canvas');s.width=Math.ceil(SPW*M.spk);s.height=Math.ceil(SPH*M.spk);const c=s.getContext('2d');c.setTransform(M.spk,0,0,M.spk,SPOX*M.spk,SPOY*M.spk);fn(c);M.spr.set(fn,s)}return s}
function decor(c,d,t){const s=spr(decFn(d));c.save();c.translate(d.x,d.y);const sw=d.sway?Math.sin(t*1.3+d.ph)*d.sway:0;c.transform(d.flip?-d.s:d.s,0,sw*d.s,d.s,0,0);c.drawImage(s,-SPOX,-SPOY,SPW,SPH);c.restore()}

  function mapVolcano(c,t){shadow(c,110,22,2);poly(c,[-112,0,-40,-118,-14,-128,18,-124,46,-112,116,0]);fs(c,'#3d3540',OUT,3);poly(c,[10,0,4,-126,46,-112,116,0]);c.fillStyle='rgba(0,0,20,.28)';c.fill();
    const pu=.5+.5*Math.sin(t*1.9);glow(c,2,-128,56+pu*16,'255,130,40',.6+pu*.3);ell(c,2,-124,30,8);fs(c,'#ffb23a',OUT,2.5);
    c.lineCap='round';c.lineJoin='round';c.strokeStyle='#ff7a2e';c.lineWidth=5;c.beginPath();c.moveTo(-8,-120);c.lineTo(-24,-80);c.lineTo(-16,-50);c.lineTo(-34,-18);c.moveTo(14,-120);c.lineTo(30,-76);c.lineTo(22,-40);c.stroke();
    c.strokeStyle='rgba(255,232,150,.9)';c.lineWidth=2.4;c.setLineDash([7,26]);c.lineDashOffset=-t*22;c.stroke();c.setLineDash([]);drawSkull(c,0,-66,2.2);
    for(let i=0;i<6;i++){const ph=(t*.11+i/6)%1,x=2+Math.sin(i*2.1+ph*3)*10+ph*46,y=-132-ph*120,r=10+ph*24;c.fillStyle=`rgba(60,52,64,${.42*(1-ph)*Math.min(1,ph*7)})`;ell(c,x,y,r,r*.85);c.fill()}
    for(let i=0;i<9;i++){const ph=(t*.33+i*.137)%1,x=2+Math.sin(i*12.9)*12+(i%2?1:-1)*ph*ph*(26+i*5),y=-128-ph*78+ph*ph*96;glow(c,x,y,3.5,'255,180,70',1-ph)}}

  /* the stops. 0: a road not yet reached, a weathered waystone with a chained lock and a torn grey pennant. 1: the road to fight next, a war camp with
     its banner, campfire and a ring of light. 2: a road that holds, a small keep in the king's colours; a crown over it when every trial is three stars */
  function mapMark(c,i,st,best,t){const P=DEAD?{stone:'#4a3640',stone2:'#2c1c24',dark:'#1a0d12',ban:'#9e1218',ban2:'#d02a2a',gold:'#c9a24a',fire:'130,255,150',flame:'#7fe06a',flame2:'#dcffc0',wood:'#3a2622',cloth:'#4b3a40',grey:'#5a4c56',grey2:'#352a31',mist:'140,120,130',ring:'255,90,80'}
      :{stone:'#a9afc3',stone2:'#737a96',dark:'#3a2a22',ban:'#c43a2e',ban2:'#e8574b',gold:'#ffd24d',fire:'255,160,60',flame:'#ff9a3c',flame2:'#ffe08a',wood:'#6b4a2e',cloth:'#d8c49a',grey:'#8e90a6',grey2:'#585a70',mist:'205,210,230',ring:'255,224,138'};
    c.lineCap='round';c.lineJoin='round';
    if(st===0){c.globalAlpha=.92;shadow(c,26,8,2);
      for(let j=0;j<2;j++){c.fillStyle=`rgba(${P.mist},${.16-j*.05})`;ell(c,Math.sin(t*.4+i+j*2)*9,-5-j*5,30+j*8,8);c.fill()}
      c.strokeStyle=P.grey2;c.lineWidth=3.5;c.beginPath();c.moveTo(13,0);c.lineTo(17,-54);c.stroke();
      const w1=Math.sin(t*1.4+i)*2,w2=Math.sin(t*1.7+i+1)*2;poly(c,[17,-54,31+w1,-47,25,-41,29+w2,-33,17,-29]);fs(c,P.grey2,OUT,1.5);
      rr(c,-11,-34,22,34,5);fs(c,P.grey,OUT,2);c.strokeStyle='rgba(0,0,0,.28)';c.lineWidth=1.3;c.beginPath();c.moveTo(-4,-30);c.lineTo(1,-20);c.lineTo(-2,-12);c.moveTo(5,-9);c.lineTo(8,-3);c.stroke();
      c.strokeStyle='#3a3a4a';c.lineWidth=2;for(let j=0;j<5;j++){c.beginPath();c.arc(-10+j*5,-21+(j%2)*1.5,2,0,TAU);c.stroke()}
      rr(c,-5,-24,10,9,2);fs(c,'#7d82a0',OUT,1.6);c.strokeStyle='#cfd6e0';c.lineWidth=1.8;c.beginPath();c.arc(0,-25,3,Math.PI,0);c.stroke();c.fillStyle=OUT;c.beginPath();c.arc(0,-20,1.3,0,TAU);c.fill();c.globalAlpha=1;return}
    if(st===1){c.scale(1.12,1.12);shadow(c,42,13,3);
      /* a ring of light pulsing round the camp */
      glow(c,0,-6,56,P.ring,.3+.1*Math.sin(t*2));c.strokeStyle=`rgba(${P.ring},.5)`;c.lineWidth=2.5;ell(c,0,4,24,9.5);c.stroke();for(let j=0;j<2;j++){const pu=(t*.55+j*.5)%1,r=24+pu*38;c.strokeStyle=`rgba(${P.ring},${(1-pu)*.9})`;c.lineWidth=3.5-pu*2;ell(c,0,4,r,r*.38);c.stroke()}
      /* tent */
      poly(c,[-40,2,-20,-32,0,2]);fs(c,P.cloth,OUT,2);poly(c,[-25,2,-20,-16,-15,2]);fs(c,P.dark,null);c.strokeStyle=P.ban;c.lineWidth=2.5;c.beginPath();c.moveTo(-20,-32);c.lineTo(-33,-8);c.stroke();
      /* crossed swords planted by the fire */
      for(const q of[[24,2,36,-24],[36,2,24,-24]]){c.strokeStyle=OUT;c.lineWidth=5;c.beginPath();c.moveTo(q[0],q[1]);c.lineTo(q[2],q[3]);c.stroke();c.strokeStyle='#cfd6e0';c.lineWidth=2.4;c.beginPath();c.moveTo(q[0],q[1]);c.lineTo(q[2],q[3]);c.stroke()}
      c.strokeStyle=P.gold;c.lineWidth=3;c.beginPath();c.moveTo(22,-17);c.lineTo(29,-13);c.moveTo(38,-17);c.lineTo(31,-13);c.stroke();
      /* the banner */
      c.strokeStyle=P.wood;c.lineWidth=3.2;c.beginPath();c.moveTo(12,0);c.lineTo(12,-80);c.stroke();c.beginPath();c.arc(12,-82,3.2,0,TAU);fs(c,P.gold,OUT,1.4);
      flag(c,13,-80,t*1.25+i,P.ban2,32,19);c.beginPath();c.arc(28,-70+Math.sin((t*1.25+i)*5+2)*1.4,3.6,0,TAU);fs(c,P.gold,OUT,1.2);
      /* campfire */
      const fl=1+Math.sin(t*11+i)*.14,fx=Math.sin(t*17+i*2)*1.6;glow(c,2,-9,24,P.fire,.5+.25*Math.sin(t*9+i));
      c.strokeStyle=P.wood;c.lineWidth=3.4;c.beginPath();c.moveTo(-5,3);c.lineTo(9,-1);c.moveTo(-4,-1);c.lineTo(8,3);c.stroke();
      poly(c,[-6,1,-5+fx,-9*fl,-1,-7,2,-20*fl,4,-8,7-fx,-11*fl,9,1]);fs(c,P.flame,OUT,1.5);poly(c,[-2,0,-1+fx*.5,-6*fl,2,-11*fl,4,-5,5,0]);fs(c,P.flame2,null);
      for(let j=0;j<5;j++){const ph=(t*.55+j*.2)%1;glow(c,2+Math.sin(t*3+j*2)*5*ph,-12-ph*42,2.2,P.fire,(1-ph)*.9)}
      for(let j=0;j<3;j++){const ph=(t*.3+j/3)%1;c.fillStyle=`rgba(90,80,96,${.3*(1-ph)*Math.min(1,ph*6)})`;ell(c,2+Math.sin(t*.9+j)*4+ph*9,-26-ph*44,4+ph*9,(4+ph*9)*.85);c.fill()}return}
    /* a keep that holds */
    shadow(c,34,10,2);rr(c,-22,-46,44,46,3);fs(c,P.stone,OUT,2);c.fillStyle='rgba(0,0,30,.14)';c.fillRect(8,-46,14,46);
    c.strokeStyle='rgba(0,0,0,.18)';c.lineWidth=1.2;for(let j=0;j<4;j++){c.beginPath();c.moveTo(-20,-38+j*10);c.lineTo(20,-38+j*10);c.stroke()}
    for(let j=0;j<4;j++){rr(c,-22+j*12,-53,8,8,1.5);fs(c,P.stone,OUT,1.8)}
    rr(c,-7,-18,14,18,6);fs(c,P.dark,OUT,1.6);
    const wk=.4+.3*Math.sin(t*2.3+i*1.7);glow(c,0,-34,12,DEAD?'120,255,150':'255,210,110',wk);rr(c,-3.5,-38,7,8,2);fs(c,DEAD?'#9fffb0':'#ffe08a',OUT,1.3);
    c.strokeStyle=P.wood;c.lineWidth=2.6;c.beginPath();c.moveTo(0,-53);c.lineTo(0,-88);c.stroke();flag(c,1,-88,t*1.1+i,P.ban2,24,14);
    for(let j=0;j<4;j++){const ph=(t*.22+j/4)%1;c.fillStyle=`rgba(90,80,96,${.32*(1-ph)*Math.min(1,ph*6)})`;ell(c,16+Math.sin(t+j)*3+ph*10,-56-ph*36,3+ph*7,(3+ph*7)*.85);c.fill()}
    if(best){const y=-100+Math.sin(t*1.6+i)*2.5;glow(c,0,y,16,'255,224,138',.35);poly(c,[-10,y+4,-10,y-6,-5,y-1,0,y-9,5,y-1,10,y-6,10,y+4]);fs(c,P.gold,OUT,1.6);c.fillStyle=P.ban2;c.beginPath();c.arc(0,y+1,1.8,0,TAU);c.fill()}}


/* ---------- each frame ---------- */
/* o.base: the painted ground to use (default the map's own); o.view: [x0,y0,x1,y1] of the world in view (default all); o.calm: no heroes, foes or stops */
function draw(c,t,o){o=o||{};const v=o.view||[0,0,MW,MH],inV=(x,y,m)=>x>v[0]-m&&x<v[2]+m&&y>v[1]-m&&y<v[3]+m,hi=DEAD?'255,120,110':'255,255,255',len=MAPPATH.len,q=M.o;
  c.drawImage(o.base||M.base,0,0,MW,MH);c.lineCap='round';
  /* running water, ripples, ice glints, lava */
  c.lineWidth=2.2;for(let i=0;i<22;i++){const d=(i*67+t*36)%RIVER.len,off=((i*37)%20)-10;pathAt(RIVER,d,q);const x=q.x-q.ty*off,y=q.y+q.tx*off;if(!inV(x,y,20))continue;c.strokeStyle=`rgba(${hi},${.6*Math.sin(d/RIVER.len*Math.PI)})`;c.beginPath();c.moveTo(x-q.tx*7,y-q.ty*7);c.quadraticCurveTo(x-q.ty*2,y+q.tx*2,x+q.tx*7,y+q.ty*7);c.stroke()}
  for(const p of PONDS){const x0=p[0],y0=p[1],r=p[2],ry=r*.48;if(!inV(x0,y0,r+80))continue;
    if(!DEAD&&p[3]==='ash'){glow(c,x0,y0,r+90,'255,120,30',.3+.12*Math.sin(t*1.7));c.lineWidth=2.6;for(let i=0;i<7;i++){const u=t*.35+i*.37,ph=u%1,x=x0+Math.sin(i*2.4+(u|0))*r*.6,y=y0+Math.cos(i*1.7+(u|0))*ry*.5;c.strokeStyle=`rgba(255,235,150,${1-ph})`;ell(c,x,y,3+ph*12,(3+ph*12)*.5);c.stroke()}}
    else if(!DEAD&&p[3]==='frost'){c.lineWidth=2;for(let i=0;i<7;i++){const a=Math.max(0,Math.sin(t*1.4+i*2.1)),x=x0+Math.sin(i*2.4)*r*.65,y=y0+Math.cos(i*1.7)*ry*.55,s=6*a;c.strokeStyle=`rgba(255,255,255,${a})`;c.beginPath();c.moveTo(x-s,y);c.lineTo(x+s,y);c.moveTo(x,y-s);c.lineTo(x,y+s);c.stroke()}}
    else{c.lineWidth=2.4;for(let i=0;i<6;i++){const ph=t*.5+i*1.9+x0,x=x0+Math.sin(i*2.4)*r*.55+Math.sin(ph)*9,y=y0+Math.cos(i*1.7)*ry*.55;c.strokeStyle=`rgba(${hi},${.3+.25*Math.sin(ph*2)})`;c.beginPath();c.moveTo(x-10,y);c.quadraticCurveTo(x,y-3.5,x+10,y);c.stroke()}}}
  /* waves rolling onto the beach, ships, gulls */
  c.lineWidth=2;for(let i=0;i<26;i++){const x=(i*61)%1500,ph=(t*.25+i*.37)%1,y=coast(x)+10+ph*26;if(!inV(x,y,30))continue;c.strokeStyle=`rgba(${hi},${.55*(1-ph)})`;c.beginPath();c.moveTo(x-14,y+3);c.quadraticCurveTo(x,y-2,x+14,y+3);c.stroke()}
  for(const s of SHIPS){const x=((s.p*1500+t*9*s.s)%1700)-100,y=s.y+Math.sin(t*.3+s.p*9)*6;if(x>40&&x<1440&&y>coast(x)+22&&inV(x,y,60))ship(c,x,y,s.s*1.1,t,DEAD)}
  sideRoads(c,t,inV);
  /* cloud shadows */
  c.fillStyle='rgba(20,30,70,.07)';for(let i=0;i<9;i++){const r=230+i*30,x=(i*530+t*(10+i*2.5))%(MW+r*2)-r,y=200+(i*197)%(MH-200);if(inV(x,y,r))ell(c,x,y,r,r*.42),c.fill()}
  /* the heroes walk out to the next road and back; the Warlord's rabble comes down from the mountain as far as the road that still holds */
  const Q=M.q;Q.length=0;for(const d of items())if(inV(d.x,d.y,d.castle||d.volcano?260:90))Q.push(d);let f=0;while(f<5&&held(f))f++;
  if(!o.calm){const fd=f<5?len*NODE_F[f]:len*.985;
    const d0=len*.075,d1=Math.max(d0+30,fd-110),tt=(d1-d0)/36,P=2*(tt+5),tc=t%P,back=tc>=tt+5,u=tc<tt?tc/tt:tc<tt+5?1:tc<2*tt+5?1-(tc-tt-5)/tt:0,walking=tc<tt||(back&&tc<2*tt+5);
    HKEYS.forEach((k,i)=>{if(!heroOpen(k))return;pathAt(MAPPATH,Math.max(4,d0+(d1-d0)*u-i*28),q);if(inV(q.x,q.y,140))Q.push({x:q.x,y:q.y,hero:k,a:1,face:(back?-q.tx:q.tx)>=0?1:-1,walk:walking?t*6.5+i:0})});
    if(f<5){const stop=fd+117,span=len-stop,n=FOES.length;for(let i=0;i<n;i++){const d=len-((t*25+i*span/n)%span),a=Math.min(1,(d-stop)/54,(len-d)/39);if(a<=0)continue;pathAt(MAPPATH,d,q);const off=((i*29)%22)-11,x=q.x-q.ty*off,y=q.y+q.tx*off;if(inV(x,y,120))Q.push({x,y,foe:FOES[i],a,face:q.tx<=0?1:-1,walk:t*7+i*1.7})}}
    /* a merchant's wagon on the safe stretch of the road, in the living world */
    if(!DEAD){const sd=Math.max(80,fd-200),w=(t*22)%(sd*2),d=w<sd?w:sd*2-w;pathAt(MAPPATH,Math.max(20,d),q);if(inV(q.x,q.y,120))Q.push({x:q.x,y:q.y+2,cart:1,face:(w<sd?q.tx:-q.tx)>=0?1:-1})}
    for(const d of sideNodes())if(inV(d.x,d.y,90))Q.push({x:d.x,y:d.y+8,sidemark:d});
    for(let i=0;i<5;i++)if(inV(NODES[i][0],NODES[i][1],220)){const st=held(i)?2:open(i)?1:0;Q.push({x:NODES[i][0],y:NODES[i][1]+8,mark:i,st,best:st===2&&(DEAD?Save.data.dstars[i]>=3&&Save.data.dstars2[i]>=3:Save.data.stars[i].every(n=>n>=3))})}}
  if(!DEAD)SHEEP.forEach((s,j)=>{for(let i=0;i<7;i++){const x=s[0]+Math.sin(i*2.1+t*.08+j)*36+((i*13)%20),y=s[1]+Math.cos(i*1.7+t*.06+j)*16;if(inV(x,y,10))Q.push({x,y,sheep:i+j*7})}});
  Q.sort((a,b)=>a.y-b.y);
  for(const d of Q){
    if(d.fn)decor(c,d,t);
    else if(d.mark!=null){c.save();c.translate(d.x,d.y);c.scale(1.45,1.45);mapMark(c,d.mark,d.st,d.best,t);c.restore()}
    else if(d.sidemark)sideMark(c,d.sidemark,t);
    else if(d.castle){if(o.pics)mpic(c,o,'castle',d.x,d.y,DEAD?'d':'l',castlePic,0,t,3);else{c.save();c.translate(d.x,d.y);castlePic(c,t);c.restore()}}
    else if(d.volcano){c.save();c.translate(d.x,d.y);c.scale(1.5,1.5);(DEAD?deadVolcano:mapVolcano)(c,t);c.restore()}
    else if(d.mill)windmill(c,d.x,d.y,t,DEAD);
    else if(d.light)lighthouse(c,d.x,d.y,t,DEAD);
    else if(d.stone){c.save();c.translate(d.x,d.y);c.scale(1.2,1.2);masonStone(c,0,0,t,DEAD);c.restore()}
    else if(d.sheep!=null)sheep(c,d.x,d.y,t,d.sheep);
    else if(d.cart){if(o.pics)mpic(c,o,'cart',d.x,d.y,d.face,cartPic,d.face,t,2);else{c.save();c.translate(d.x,d.y);cartPic(c,t,d.face);c.restore()}}
    else if(d.hero&&o.pics)mpic(c,o,'h'+d.hero,d.x,d.y,d.hero+d.face+(DEAD?'d':'l'),HPIC[d.hero]||(HPIC[d.hero]=heroPic(d.hero)),{f:d.face,w:d.walk},t);
    else{c.save();c.translate(d.x,d.y);c.globalAlpha=d.a;c.fillStyle='rgba(20,20,45,.25)';ell(c,0,1,13,5);c.fill();if(d.hero){c.scale(d.face*.92,.92);HERO_ART[d.hero](c,d.walk,0,t)}else{c.scale(d.face*1.15,1.15);if(o.pics)foePose(c,o,d.foe,d.walk,t,d,1.15);else EART(d.foe)(c,d.walk,0,t,d)}c.restore()}}
  /* smoke from the chimneys */
  for(let i=0;i<M.houses.length;i+=3){const h=M.houses[i];if(!inV(h[0],h[1],40))continue;for(let j=0;j<3;j++){const ph=(t*.2+j/3+i*.13)%1;c.fillStyle=DEAD?`rgba(40,30,34,${.35*(1-ph)})`:`rgba(235,232,228,${.4*(1-ph)*Math.min(1,ph*6)})`;ell(c,h[0]+10+Math.sin(t+j+i)*3+ph*14,h[1]-24-ph*40,3+ph*7,(3+ph*7)*.85);c.fill()}}
  /* Gloomwings over the mountain, gulls over the sea, birds over everything else */
  if(f<5)for(let i=0;i<4;i++){const a=t*.55+i*1.6;c.save();c.translate(VOLC[0]-6+Math.cos(a)*(140+i*20),VOLC[1]-160+Math.sin(a)*33+Math.sin(t*3+i)*6);c.scale((Math.sin(a)<=0?1:-1)*.9,.9);if(o.pics)foePose(c,o,'bat',0,t+i,undefined,.9);else EART('bat')(c,0,0,t+i);c.restore()}
  c.strokeStyle=DEAD?'rgba(20,10,14,.8)':'rgba(34,34,58,.7)';c.lineWidth=2.2;for(let j=0;j<4;j++){const bx=((t*(46+j*12)+j*700)%(MW+700))-350,by=260+j*260+Math.sin(t*.45+j*2)*36;if(!inV(bx,by,120))continue;for(let i=0;i<5;i++){const x=bx-Math.abs(i-2)*19,y=by+(i-2)*12,fl=Math.sin(t*8+i*1.3+j)*4.5;c.beginPath();c.moveTo(x-9,y-fl);c.quadraticCurveTo(x-3.5,y-2,x,y);c.quadraticCurveTo(x+3.5,y-2,x+9,y-fl);c.stroke()}}
  if(!DEAD){c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=1.8;for(let i=0;i<6;i++){const a=t*.4+i*1.1,x=500+i*150+Math.cos(a)*60,y=1270+Math.sin(a*1.3)*20;if(!inV(x,y,20))continue;const fl=Math.sin(t*9+i)*3;c.beginPath();c.moveTo(x-6,y-fl);c.quadraticCurveTo(x-2,y-1,x,y);c.quadraticCurveTo(x+2,y-1,x+6,y-fl);c.stroke()}}
  /* uncharted: cloud over the far east */
  c.globalAlpha=.85;for(let i=0;i<18;i++){const x=MW+10+Math.sin(t*.07+i*2)*40-((i*53)%120),y=(i*79)%MH,r=110+((i*41)%70);if(!inV(x,y,r))continue;c.drawImage(cloudPuff(DEAD),x-r,y-r*.7,r*2,r*1.4)}c.globalAlpha=1;
  if(DEAD){if(o.weather!==false){const W2=v[2]-v[0],H2=v[3]-v[1];for(const p of MAPWX){const y=v[1]+((p.y*H2/H+t*34*p.s)%H2),x=v[0]+((p.x*W2/W+Math.sin(t*.7+p.ph)*30+t*10)%W2);c.fillStyle='rgba(200,195,200,.6)';ell(c,x,y,1.5+p.s,1.1+p.s*.7);c.fill()}}return}
  /* each country has its own weather: leaves, fireflies, blown sand, snow, embers */
  if(o.weather===false)return;
  for(let i=0;i<16;i++){const s=.7+(i%4)*.2,x=(i*83+t*30*s+Math.sin(t+i)*20)%650,y=(i*127+t*19*s)%(MH-260)+220;if(!inV(x,y,10))continue;c.save();c.translate(x,y);c.rotate(t*2+i);c.fillStyle=i%2?'rgba(255,240,150,.75)':'rgba(215,245,160,.8)';ell(c,0,0,4.5,2);c.fill();c.restore()}
  for(let i=0;i<14;i++){const x=650+(i*61+Math.sin(t*.5+i*1.7)*60+t*6+75)%340,y=220+(i*131+Math.cos(t*.6+i*2.3)*39+45)%(MH-420);if(inV(x,y,10))glow(c,x,y,8,'200,255,140',.45+.4*Math.sin(t*3+i*2))}
  c.lineWidth=2.2;for(let i=0;i<10;i++){const qq=(i*97+t*69*(.7+i*.12))%380,x=1005+qq,y=240+(i*139)%(MH-560)+Math.sin(t*.6+i)*12;if(!inV(x,y,60))continue;c.strokeStyle=`rgba(255,248,222,${.5*Math.sin(qq/380*Math.PI)})`;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+27,y-6,x+66,y);c.stroke()}
  c.fillStyle='rgba(255,255,255,.9)';for(let i=0;i<46;i++){const s=.6+(i%5)*.2,x=1380+(i*53+Math.sin(t*.8+i)*21+t*12*s+30)%337,y=(i*97+t*60*s)%(MH-120)+120;if(inV(x,y,10))ell(c,x,y,1.5+s*1.5,1.5+s*1.5),c.fill()}
  for(let i=0;i<20;i++){const s=.6+(i%4)*.25,x=1717+(i*71+Math.sin(t*1.1+i)*27+30)%640,y=MH-((i*113+t*51*s)%(MH-135));if(inV(x,y,10))glow(c,x,y,4.5+s*3,'255,150,50',.5+.4*Math.sin(t*4+i))}}
const PUFF={};function cloudPuff(dead){const k=dead?'d':'l';let p=PUFF[k];if(!p){p=PUFF[k]=document.createElement('canvas');p.width=p.height=96;const x=p.getContext('2d'),g=x.createRadialGradient(48,48,0,48,48,48),cl=dead?'40,14,20':'240,242,250';g.addColorStop(0,`rgba(${cl},.95)`);g.addColorStop(.55,`rgba(${cl},.75)`);g.addColorStop(1,`rgba(${cl},0)`);x.fillStyle=g;x.fillRect(0,0,96,96)}return p}
const MAPWX=[];{const R=rng(5);for(let i=0;i<110;i++)MAPWX.push({x:R()*W,y:R()*H,s:.6+R()*.8,ph:R()*TAU})}

/* ---------- the view ---------- */
const cam={x:0,y:0,z:.9,tz:null,ax:0,ay:0,vx:0,vy:0},ZMAX=1.7;let ZMIN=W/MW;
function clampCam(){ZMIN=VW/MW;cam.z=clamp(cam.z,ZMIN,ZMAX);cam.x=clamp(cam.x,0,MW-VW/cam.z);cam.y=clamp(cam.y,0,MH-H/cam.z)}
function zoomAt(z,sx,sy){const wx=cam.x+sx/cam.z,wy=cam.y+sy/cam.z;cam.z=clamp(z,ZMIN,ZMAX);cam.x=wx-sx/cam.z;cam.y=wy-sy/cam.z;clampCam()}
function zoomTo(z,sx,sy){z=clamp(z,ZMIN,ZMAX);if(REDUCED){cam.tz=null;zoomAt(z,sx,sy);return}cam.tz=z;cam.ax=sx;cam.ay=sy}
function focus(x,y,z){cam.tz=null;cam.vx=cam.vy=0;cam.z=clamp(z,ZMIN,ZMAX);cam.x=x-VW/2/cam.z;cam.y=y-H/2/cam.z;clampCam()}
function tick(dt){if(cam.tz!=null){const d=cam.tz-cam.z;if(Math.abs(d)<.003){zoomAt(cam.tz,cam.ax,cam.ay);cam.tz=null}else zoomAt(cam.z+d*(1-Math.exp(-dt*11)),cam.ax,cam.ay)}
  if(!drag&&(Math.abs(cam.vx)>2||Math.abs(cam.vy)>2)){cam.x+=cam.vx*dt/cam.z;cam.y+=cam.vy*dt/cam.z;const k=Math.exp(-dt*5);cam.vx*=k;cam.vy*=k;clampCam()}}
/* where the next road is, for the view to open on */
function home(){let f=0;while(f<5&&held(f))f++;const n=NODES[Math.min(f,4)];focus(n[0]-120,n[1]-40,.9)}
/* the mason's stone (0495-credits.js): its note opens above it and follows the view */
const stoneAt=()=>[(STONE[0]-cam.x)*cam.z,(STONE[1]-30-cam.y)*cam.z];
function stoneTap(s){const n=$('stoneNote'),p=stoneAt();if(Math.hypot(s.x-p[0],s.y-p[1])<36*UIZ){SFX.click();n.hidden=false;placeNote()}else n.hidden=true}
function placeNote(){const n=$('stoneNote');if(n.hidden)return;const p=stoneAt(),w=n.offsetWidth||300,h=n.offsetHeight||170;
  n.style.left=clamp(p[0]-w/2,8,VW-w-8)+'px';n.style.top=clamp(p[1]-h-22*cam.z,70,H-h-8)+'px'}
/* the stops' buttons follow the view */
function place(){placeNote();const bs=$('nodes').children,SN=sideNodes();for(let i=0;i<bs.length;i++){const n=i<NODES.length?NODES[i]:SN[i-NODES.length]?[SN[i-NODES.length].x,SN[i-NODES.length].y]:[-999,-999],x=(n[0]-cam.x)*cam.z,y=(n[1]-cam.y)*cam.z;bs[i].style.left=x+'px';bs[i].style.top=y+'px';bs[i].style.visibility=x<-120||x>VW+120||y<-60||y>H+140?'hidden':''}}
const PTR=new Map();let drag=null,pinch=null,lastMove=0;
function sp(ev){const r=$('mapCv').getBoundingClientRect();if(document.body.classList.contains('rot'))return{x:(ev.clientY-r.top)/r.height*VW,y:(r.right-ev.clientX)/r.width*H};return{x:(ev.clientX-r.left)/r.width*VW,y:(ev.clientY-r.top)/r.height*H}}
function hook(){const mc=$('mapCv');mc.style.touchAction='none';mc.style.cursor='grab';
  mc.addEventListener('pointerdown',ev=>{SFX.unlock();const s=sp(ev);try{mc.setPointerCapture(ev.pointerId)}catch(e){}PTR.set(ev.pointerId,s);cam.tz=null;cam.vx=cam.vy=0;
    if(PTR.size>=2){const [a,b]=[...PTR.values()];pinch={d0:Math.max(20,Math.hypot(a.x-b.x,a.y-b.y)),z0:cam.z,wx:cam.x+(a.x+b.x)/2/cam.z,wy:cam.y+(a.y+b.y)/2/cam.z};drag=null;return}
    drag={id:ev.pointerId,sx:s.x,sy:s.y,cx:cam.x,cy:cam.y,moved:false,lx:s.x,ly:s.y,lt:performance.now()};mc.style.cursor='grabbing'});
  mc.addEventListener('pointermove',ev=>{const p=PTR.get(ev.pointerId);if(!p)return;const s=sp(ev);p.x=s.x;p.y=s.y;
    if(pinch&&PTR.size>=2){const [a,b]=[...PTR.values()],d=Math.hypot(a.x-b.x,a.y-b.y),mx=(a.x+b.x)/2,my=(a.y+b.y)/2;cam.z=clamp(pinch.z0*d/pinch.d0,ZMIN,ZMAX);cam.x=pinch.wx-mx/cam.z;cam.y=pinch.wy-my/cam.z;clampCam();return}
    if(drag&&drag.id===ev.pointerId){if(!drag.moved&&Math.hypot(s.x-drag.sx,s.y-drag.sy)>6)drag.moved=true;if(drag.moved){cam.x=drag.cx-(s.x-drag.sx)/cam.z;cam.y=drag.cy-(s.y-drag.sy)/cam.z;clampCam();
      const n=performance.now(),dt=Math.max(1,n-drag.lt);cam.vx=-(s.x-drag.lx)/dt*1000*.9;cam.vy=-(s.y-drag.ly)/dt*1000*.9;drag.lx=s.x;drag.ly=s.y;drag.lt=n}}});
  const up=ev=>{PTR.delete(ev.pointerId);if(pinch){if(PTR.size<2)pinch=null;return}if(drag&&drag.id===ev.pointerId){if(!drag.moved&&ev.type==='pointerup')stoneTap(sp(ev));if(performance.now()-drag.lt>90)cam.vx=cam.vy=0;drag=null;mc.style.cursor='grab'}};
  mc.addEventListener('pointerup',up);mc.addEventListener('pointercancel',up);
  mc.addEventListener('wheel',ev=>{ev.preventDefault();const s=sp(ev);zoomTo((cam.tz!=null?cam.tz:cam.z)*(ev.deltaY<0?1.15:1/1.15),s.x,s.y)},{passive:false});
  const zin=$('bMapIn'),zout=$('bMapOut');zin.innerHTML=ICON.zoom;zout.innerHTML=ICON.zoomOut;
  zin.onclick=()=>{SFX.unlock();SFX.click();zoomTo((cam.tz!=null?cam.tz:cam.z)*1.35,VW/2,H/2)};zout.onclick=()=>{SFX.unlock();SFX.click();zoomTo((cam.tz!=null?cam.tz:cam.z)/1.35,VW/2,H/2)}}

/* ---------- the map screen ---------- */
function ready(){const k=World.k||1,pk=Math.min(k*1.3,Math.sqrt(8e6/(MW*MH)));if(M.pk!==pk||M.dead!==DEAD){M.pk=pk;M.dead=DEAD;M.items=null;paint(M.base,DEAD,pk);items()}
  const sk=Math.min(k*1.7,2.4);if(Math.abs(sk-M.spk)>.01){M.spk=sk;M.spr.clear()}}
/* the other world's ground, for a story that shows both */
function alt(dead){const k=Math.min(World.k||1,1.2);if(!M.alt[dead]||M.alt[dead].k!==k){const b=document.createElement('canvas');paint(b,dead,k*1.1);M.alt[dead]={b,k}}return M.alt[dead].b}
function frame(dt){ready();if(!REDUCED)M.t+=dt;tick(dt);clampCam();const mc=$('mapCv'),k=World.k||1,w=Math.round(VW*k),h=Math.round(H*k);if(mc.width!==w||mc.height!==h){mc.width=w;mc.height=h}
  const c=mc.getContext('2d'),z=cam.z;c.setTransform(k*z,0,0,k*z,-cam.x*k*z,-cam.y*k*z);c.globalAlpha=1;draw(c,M.t,{view:[cam.x,cam.y,cam.x+VW/z,cam.y+H/z],kz:k*z,pics:TPS[GFX.lv|0]});
  c.setTransform(k,0,0,k,SOX*k,0);if(DEAD)deadSky(c,M.t,1,{x:-SOX,y:0,w:VW,h:H});c.setTransform(k,0,0,k,0,0);if(DEAD){const v=c.createRadialGradient(VW/2,H/2,H*.45,VW/2,H/2,H);v.addColorStop(0,'rgba(20,2,6,0)');v.addColorStop(1,'rgba(20,2,6,.6)');c.fillStyle=v;c.fillRect(0,0,VW,H)}
  else{const v=c.createRadialGradient(VW/2,H/2,H*.45,VW/2,H/2,H);v.addColorStop(0,'rgba(20,25,60,0)');v.addColorStop(1,'rgba(20,25,60,.4)');c.fillStyle=v;c.fillRect(0,0,VW,H)}
  place();GFX.post('map',{t:M.t,nodes:NODES.map((n,i)=>held(i)?2:open(i)?1:0)})}
const geo={river:RIVER,river2:RIVER2,ponds:PONDS,coast,volc:VOLC,castle:CASTLE,houses:()=>M.houses};
return{draw,frame,ready,alt,home,place,hook,focus,zoomTo,cam,geo,get t(){return M.t},items,mark:mapMark}})();

Lang.add(String.raw`
;; ---------- the world map: zoom out ----------
Step back
拉远
`);
