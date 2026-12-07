/* ================= the Salt Road's black ships =================
   On Wreckers' Cove and the Lighthouse whatever comes from the sea comes in a ship that anchors and lowers a plank onto the sand; its raiders climb out
   of the hatch one at a time and walk down the plank.
   - L.ships (0490c-sidemaps.js): the roads that come from the sea. Their data starts at the ship's far rail (the door); the road's first stretch is
     the plank, down to 14 past the surf.
   - L.shipAt[road] (shipPrep, from kitPrep): the door, the road's way there (ux, uy), the plank's length, the ship's middle at the water line (x, y), the
     way it faces as it comes in (f: from the right on the Cove's slanting shore; from the nearer side on the Lighthouse's straight one).
   - KIT.ships: a ship is called for a road (shipCall) when the next wave will use it (as the battle opens, or SHIP.lead s before the next wave), when a
     wave starts with it, or when anything is sent down it (the sandbox, a random road). States: 'in' (ease out, faster while raiders wait aboard),
     'moor' (oars in, anchor down, plank down), 'land' (raiders off), 'turn' (plank up, oars out, once shipNeed says nothing more is coming that way)
     and 'out' (backing out the way it came, still facing the shore).
   - A walker made for a ship's road (spawn wrapper) waits aboard: e.pre with no pace, e.hid, e.aboard, in the ship's queue; nothing can touch it. Once
     the plank is down they leave SHIP.gap s apart (a big one takes longer): each climbs out of the hatch (e.dig 1 -> 0, e.landT) and walks across the
     deck (the rest of its pre stretch, e.d -deck -> 0) onto the plank and the road.
   - The title's battle and the benchmark (shipShow) have two ships already moored as scenery (shipMoored: the two nearest the middle); a walker they
     put on a ship's road starts on the sand at the plank's foot or further on.
   - Pictures: drawShip(c,t,o), origin at the water line under the hull's middle, facing right (o.f -1 faces left; between -1 and 1 while it turns).
     The hull x -168..166, the snout to x +214, the tail to x -206; the far rail at y -82 in the middle, the door at x +22 on it, the hatch (22,-63);
     the main masthead -262. Still parts are cached pictures (sx5_memo, mirrored for a ship facing left); sails, oars, crew, flags, lantern and water
     are drawn live. The plank is drawn on the ground (under the walkers); the ship is sorted among the rest at its far rail. */
const SHIP={rail:82,dx:22,gap:.62,lead:16,turn:1.6,moor:1.15};

/* ---------- where each road's ship lies ---------- */
function shipPrep(L){L.shipAt={};L.shipBy=new Map();
  for(const pi of L.ships||[]){const p=L.P[pi];if(!p)continue;const a=p.pts,s=a[0],q=a[Math.min(6,a.length-1)];let ux=q[0]-s[0],uy=q[1]-s[1];const l=Math.hypot(ux,uy)||1;ux/=l;uy/=l;
    let k=0;while(k<a.length-1&&a[k][1]>seaLine(L,a[k][0])-14)k++;
    const f=L.sea&&L.sea.y?(s[0]<FW/2?1:-1):-1;
    const A={pi,door:{x:s[0],y:s[1]},ux,uy,plank:Math.max(30,k*STEP),x:s[0]-f*SHIP.dx,y:s[1]+SHIP.rail,f,deck:19/Math.max(.5,-uy)};L.shipAt[pi]=A;L.shipBy.set(p,A)}}
{const k0=kitPrep;kitPrep=function(L){k0(L);if(L.side&&L.ships)shipPrep(L)}}

/* ---------- the ships' lives ---------- */
function shipCall(pi){const L=G.L,A=L&&L.shipAt&&L.shipAt[pi];if(!A)return null;
  let s=KIT.ships.find(b=>b.pi===pi&&(b.st==='in'||b.st==='moor'||b.st==='land'));if(s)return s;
  const x0=A.f>0?-OX-340:FW+OX+340,T=clamp(Math.abs(A.x-x0)/150+1.5,4,13);
  s={pi,A,st:'in',t:0,k:0,T,x0,x:x0,y:A.y,f:A.f,face:A.f,sail:1,oar:1,plank:0,q:[],gap:0,idle:0,ph:vrand()*TAU,row:0,drop:-1};KIT.ships.push(s);return s}
/* the title's battle and the benchmark: ships moored from the start, nobody aboard */
const shipShow=()=>G.demo||G.mode==='bench';
function shipMoored(L){if(KIT.ships.length)return;const ks=Object.values(L.shipAt).sort((a,b)=>Math.abs(a.door.x-FW/2)-Math.abs(b.door.x-FW/2)).slice(0,2);
  for(const A of ks){const s=shipCall(A.pi);if(s)Object.assign(s,{st:'land',k:1,x:A.x,plank:1,sail:0,oar:0,drop:1,show:true})}}
/* is anything still coming down this road from the sea? */
function shipNeed(pi){for(const s of G.spawns)if(s.p===pi||s.pr===pi)return true;
  if(G.sandbox)return false;const nx=G.waves&&G.waves[G.wave+1];return!!nx&&nx.some(g=>g[4]===pi)}
function shipTick(dt){const L=G.L;
  /* the next wave's ships set out early: as the battle opens, and while the skulls show before each wave */
  if(!G.sandbox&&!G.over){const nx=G.waves&&G.waves[G.wave+1];if(nx&&(G.wave<0||(!G.spawning&&G.nextIn!=null&&G.nextIn<SHIP.lead)))for(const g of nx)if(L.shipAt[g[4]])shipCall(g[4])}
  for(const s of KIT.ships){s.t+=dt;
    if(s.st==='in'){const r=(s.q.length?1.8:1)/s.T;s.k=Math.min(1,s.k+dt*r);const e=1-(1-s.k)*(1-s.k);s.x=lerp(s.x0,s.A.x,e);s.row+=dt*(3.2+2.4*(1-s.k));
      s.sail=clamp((1-s.k)/.22,0,1);s.oar=1;if(s.k>=1){s.st='moor';s.t=0;s.x=s.A.x;s.drop=0;SFX.play('squelch',s.x,{rate:.55,vol:.9})}}
    else if(s.st==='moor'){s.oar=Math.max(0,s.oar-dt*1.6);const pl=clamp((s.t-.4)/.6,0,1);if(pl>=1&&s.plank<1)SFX.thump();s.plank=pl;if(s.t>=SHIP.moor){s.st='land';s.t=0;s.gap=0}}
    else if(s.st==='land'){s.gap-=dt;while(s.q.length&&(s.q[0].dead||!s.q[0].pre||s.q[0].d>0)){s.q[0].aboard=null;s.q.shift()}
      if(s.q.length&&s.gap<=0){const e=s.q.shift();e.aboard=null;e.hid=false;e.dig=1;e.landT=0;s.gap=SHIP.gap*(e.def.r>=16||e.def.boss?1.7:1)}
      if(s.q.length||shipNeed(s.pi))s.idle=0;else if((s.idle+=dt)>2.4){s.st='turn';s.t=0}}
    /* plank up, oars out, and it backs out the way it came, rowing backwards, still facing the shore (a ship swinging round reads flat mid-turn);
       its sails are set once it is well off */
    else if(s.st==='turn'){s.plank=clamp(1-s.t/.5,0,1);s.face=s.f;s.sail=0;s.oar=clamp((s.t-.4)/.5,0,1);if(s.t>=.4+SHIP.turn*.5){s.st='out';s.t=0;s.k=0;s.drop=-1}}
    else if(s.st==='out'){s.k=Math.min(1,s.k+dt/s.T);s.x=lerp(s.A.x,s.x0,s.k*s.k);s.face=s.f;s.oar=1;s.sail=clamp((s.k-.3)/.25,0,1);s.row-=dt*(3.2+2.4*s.k);if(s.k>=1)s.gone=true}
    if(s.drop>=0)s.drop+=dt}
  KIT.ships=KIT.ships.filter(s=>!s.gone)}
/* a walker for a ship's road waits aboard */
{const s0=spawn;spawn=function(type,pi,bi){const e=s0(type,pi,bi),L=G.L;
  if(e&&L&&L.side&&L.shipBy&&!shipShow()&&bi==null&&!e.def.fly&&!e.def.swim&&e.d<=0){const A=L.shipBy.get(e.path);if(A){const s=shipCall(A.pi);if(s){e.pre=true;e.preV=0;e.d=-A.deck;e.hid=true;e.aboard=s;s.q.push(e);place(e)}}}
  return e}}
{const u0=updEnemy;updEnemy=function(e,dt){
  if(e.landT!=null){e.landT+=dt;if(e.landT<.45){e.dig=1-e.landT/.45;e.preV=0;if(rand()<dt*10)part(e.x+rand(-10,10),e.y-rand(0,6),rand(-20,20),rand(-40,-15),rand(.3,.5),rand(2,3),'rgba(120,90,60,.6)','dot')}
    else{e.dig=0;e.preV=Math.max(24,e.def.spd*.8);if(!e.pre)e.landT=null}}
  else if(e.aboard&&e.pre){e.hid=true}
  u0(e,dt);
  const L=G.L;if(L&&L.shipBy&&shipShow()&&!e.dead&&!e.pre&&!e.def.fly&&!e.def.swim){const A=L.shipBy.get(e.path);if(A&&e.d<A.plank+6){e.d=A.plank+6;place(e)}}}}
{const u0=update;update=function(dt){u0(dt);const L=G.L;if(L&&L.side&&L.shipAt&&KIT.ships){if(shipShow())shipMoored(L);else shipTick(dt)}}}

/* ---------- pictures: the plank on the ground, the ship among the rest ---------- */
{const g0=kitGroundLive;kitGroundLive=function(c,t){g0(c,t);const L=G.L;if(L&&L.side&&L.shipAt&&KIT.ships)for(const s of KIT.ships)if(s.plank>0)shipPlank(c,s,t)}}
function shipPlank(c,s,t){const A=s.A,d=A.door,u=s.plank,ln=A.plank*ease.out(u),ex=d.x+A.ux*ln,ey=d.y+A.uy*ln,nx=-A.uy,ny=A.ux,w=12;c.save();c.lineCap='round';c.lineJoin='round';
  /* its shadow on the water and the wet sand */
  c.beginPath();c.moveTo(d.x+nx*w,d.y+ny*w+7);c.lineTo(ex+nx*w,ey+ny*w+5);c.lineTo(ex-nx*w,ey-ny*w+5);c.lineTo(d.x-nx*w,d.y-ny*w+7);c.closePath();c.fillStyle='rgba(10,30,50,.28)';c.fill();
  /* the boards */
  c.beginPath();c.moveTo(d.x+nx*w,d.y+ny*w);c.lineTo(ex+nx*w,ey+ny*w);c.lineTo(ex-nx*w,ey-ny*w);c.lineTo(d.x-nx*w,d.y-ny*w);c.closePath();fs(c,'#9a6a3c',OUT,2.2);
  c.strokeStyle='#5a3a22';c.lineWidth=1.3;c.beginPath();for(let k=7;k<ln-3;k+=8){const x=d.x+A.ux*k,y=d.y+A.uy*k;c.moveTo(x+nx*(w-1),y+ny*(w-1));c.lineTo(x-nx*(w-1),y-ny*(w-1))}c.stroke();
  c.strokeStyle='rgba(255,220,170,.35)';c.lineWidth=1.2;c.beginPath();c.moveTo(d.x+nx*(w-2),d.y+ny*(w-2));c.lineTo(ex+nx*(w-2),ey+ny*(w-2));c.stroke();
  /* a rope rail on posts along one side */
  const side=-1,px=nx*side*(w+1),py=ny*side*(w+1);c.beginPath();for(let k=4;k<ln;k+=Math.max(14,(ln-4)/3)){const x=d.x+A.ux*k+px,y=d.y+A.uy*k+py;c.moveTo(x,y);c.lineTo(x,y-13)}c.strokeStyle=OUT;c.lineWidth=3.2;c.stroke();c.strokeStyle='#6b4628';c.lineWidth=1.6;c.stroke();
  c.beginPath();c.moveTo(d.x+A.ux*4+px,d.y+A.uy*4+py-12);c.quadraticCurveTo((d.x+ex)/2+px,(d.y+ey)/2+py-8,ex+px,ey+py-12);c.strokeStyle='#c9a46a';c.lineWidth=1.5;c.stroke();
  /* foam where it meets the surf */
  if(u>=1){const k=Math.max(0,ln-22),x=d.x+A.ux*k,y=d.y+A.uy*k;c.strokeStyle=`rgba(255,255,255,${.45+.25*Math.sin(t*3+s.ph)})`;c.lineWidth=2;c.beginPath();c.ellipse(x,y+3,14,4.5,0,0,TAU);c.stroke()}
  c.restore()}
{const i0=kitItems;kitItems=function(I){i0(I);const L=G.L;if(!L||!L.side||!L.shipAt||!KIT.ships)return;
  for(const s of KIT.ships){if(s.x+260<VB.x||s.x-260>VB.x+VB.w)continue;I.push({y:s.y-SHIP.rail,k:15,o:{x:s.x,y:s.y-SHIP.rail,draw:(c,t)=>shipItem(c,s,t)}})}}}
function shipItem(c,s,t){const bob=Math.sin(t*1.3+s.ph)*1.6,moving=s.st==='in'||s.st==='out';c.save();c.translate(s.x,s.y);
  /* the wake behind it while it moves; the water's shadow; the anchor's rope */
  const sp=s.st==='in'?(1-s.k)*1.6+.15:s.st==='out'?s.k*1.4+.2:0,dir=s.st==='out'?-s.f:s.f;
  if(sp>.05){const w0=dir===s.face?170:218;c.save();c.scale(dir,1);c.strokeStyle=`rgba(255,255,255,${Math.min(.6,sp*.5)})`;c.lineWidth=2.4;c.lineCap='round';c.beginPath();
    for(let k=0;k<2;k++){const sy=k?14:-2,dy=k?.12:-.04;for(let j=0;j<8;j++){const u=((j/8)+t*.5)%1,x=-w0-u*190,y=sy+(x+w0)*-dy,w=11-u*6;c.moveTo(x+w,y);c.quadraticCurveTo(x,y-2,x-w,y)}}c.stroke();c.restore()}
  c.fillStyle='rgba(8,24,44,.32)';ell(c,0,7,182,13);c.fill();
  c.translate(0,bob);drawShip(c,t,{f:s.face,sail:s.sail,oar:s.oar,row:s.row,moving,anchor:s.drop>=0&&s.st!=='out'?Math.min(1,s.drop/.6):0,ph:s.ph});
  c.restore()}

/* ---------- the ship ---------- */
const shp_top=x=>{const a=Math.max(0,(Math.abs(x)-70)/95);return-44-34*a*a-(x>0?6*a*a:0)};   /* the near rail */
const shp_bot=x=>{const a=Math.max(0,(Math.abs(x)-95)/72);return 8-60*Math.pow(Math.min(a,1.05),2.1)};   /* the keel */
const shp_dp=x=>{const u=Math.min(1,Math.abs(x)/172);return 38*Math.pow(1-u*u,.55)};   /* the deck's depth as we see it */
/* a still part, mirrored for a ship that faces left; drawn live while it turns */
function shp_memo(c,key,box,F,fn){if(Math.abs(Math.abs(F)-1)>1e-3){c.save();c.scale(F,1);fn(c);c.restore();return}
  if(F>0)sx5_memo(c,key,box,fn);else sx5_memo(c,key+'~',[-box[2],box[1],-box[0],box[3]],x=>{x.scale(-1,1);fn(x)})}
const SHIP_MAST=[[-20,-262,-236,-118,80],[78,-228,-204,-120,62]];   /* x, top, yard, sail's foot, half width */
function drawShip(c,t,o){const F0=o.f==null?1:o.f,F=(F0<0?-1:1)*Math.max(.24,Math.abs(F0)),sail=clamp(o.sail||0,0,1),oar=clamp(o.oar||0,0,1);c.save();c.lineJoin='round';c.lineCap='round';
  /* the deck, seen from above: the far bulwark, the planks, the hatch, the stern castle, the stores */
  shp_memo(c,'shipDeck',[-214,-164,176,-30],F,shp_deck);
  /* the crew at work about the deck */
  c.save();c.scale(F,1);const row=o.row||0,CR=[[-128,shp_top(-128)-34,1,0],[-82,shp_top(-82)-9,0,1],[-58,shp_top(-58)-9,3,2],[64,shp_top(64)-9,1,3],[104,shp_top(104)-9,0,4],[128,shp_top(128)-10,3,5]];
  sx5_raiders(c,CR,t+(o.ph||0),row);c.restore();
  /* masts, yards, rigging */
  shp_memo(c,'shipMast',[-176,-282,186,-40],F,shp_mast);
  /* the sails: set (striped, bellied by the wind) or furled on their yards */
  if(sail<1){c.globalAlpha=1-sail;shp_memo(c,'shipFurl',[-110,-252,150,-186],F,shp_furl);c.globalAlpha=1}
  c.save();c.scale(F,1);
  if(sail>0){c.globalAlpha=sail;for(let i=0;i<2;i++){const m=SHIP_MAST[i],k=.35+.65*sail;shp_sail(c,m[0],m[2],lerp(m[2]+14,m[3],k),m[4],t+i*.7,i===0,o.moving)}c.globalAlpha=1}
  /* the pennant at the main masthead, the stern's flag */
  flag(c,-20,-264,t,'#b8261e',30,10);line(c,-176,-124,-176,-150,OUT,3);line(c,-176,-124,-176,-150,'#6b4628',1.6);flag(c,-176,-150,t+1,'#2a2632',20,12);
  c.restore();
  /* the near side: hull, shields, the dragon and the tail */
  shp_memo(c,'shipHull',[-214,-194,224,14],F,shp_hull);
  c.save();c.scale(F,1);
  /* the oars, pulled together while it rows, drawn in once it is moored */
  if(oar>0){const ph=row,dip=Math.max(0,Math.sin(ph)),lift=Math.max(0,-Math.sin(ph)),bx=(16*Math.cos(ph)-12)*oar,OE=[];
    for(let x=-110;x<=110;x+=22){const y=shp_top(x)+19;OE.push([x,y,x+bx,lerp(y+6,20-10*lift,oar)])}
    c.beginPath();for(const q of OE){c.moveTo(q[0],q[1]);c.lineTo(q[2],q[3])}sx5_s(c,OUT,5);sx5_s(c,'#c9a46a',2.8);
    c.beginPath();for(const q of OE){const a=Math.atan2(q[3]-q[1],q[2]-q[0]),ex=q[2]-Math.cos(a)*2,ey=q[3]-Math.sin(a)*2;c.moveTo(ex+Math.cos(a)*8,ey+Math.sin(a)*8);c.ellipse(ex,ey,8,3.2,a,0,TAU)}fs(c,'#b8261e',OUT,1.3);
    if(oar>.8&&dip>0){c.beginPath();for(const q of OE){const r=5+(1-dip)*8;c.moveTo(q[2]+r,q[3]+2);c.ellipse(q[2],q[3]+2,r,r*.34,0,0,TAU)}sx5_s(c,'rgba(255,255,255,'+(.3+.45*dip).toFixed(3)+')',1.4)}}
  /* the anchor's rope from the bow into the sea */
  if(o.anchor>0){const a=o.anchor;c.beginPath();c.moveTo(150,-60);c.quadraticCurveTo(170,-20,lerp(160,186,a),lerp(-30,6,a));sx5_s(c,OUT,3.4);sx5_s(c,'#c9a46a',1.8);
    if(a>=1){c.strokeStyle=`rgba(255,255,255,${.4+.3*Math.sin(t*2.6)})`;c.lineWidth=1.6;ell(c,186,7,9,3);c.stroke()}}
  /* the lantern at the stern, the windows of the stern castle */
  const fl=.85+.15*Math.sin(t*9+(o.ph||0))*Math.sin(t*5.3);glow(c,-196,-140,26,'255,190,90',.55*fl);glow(c,-142,-72,22,'255,180,80',.35*fl);glow(c,-116,-68,18,'255,180,80',.3*fl);
  /* foam along the water line, the bow wave while it moves */
  c.beginPath();for(let x=-150;x<150;x+=9){const y=.5+Math.sin(t*4+x*.17)*.7;c.moveTo(x,y);c.quadraticCurveTo(x+4.5,y-2.4,x+9,y)}sx5_s(c,'rgba(255,255,255,.75)',1.8);
  if(o.moving){const sp=(t*1.4)%1;c.beginPath();c.moveTo(150,1);c.quadraticCurveTo(168,-9-Math.sin(t*3)*3,182,-2);c.quadraticCurveTo(188,1,196,3);c.quadraticCurveTo(176,4,150,4);c.closePath();sx5_f(c,'rgba(255,255,255,.82)');
    c.beginPath();for(let i=0;i<6;i++){const u=(sp+i/6)%1,x=172+u*26+i,y=-4-Math.sin(u*Math.PI)*11,r=1.8*(1-u)+.6;c.moveTo(x+r,y);c.ellipse(x,y,r,r,0,0,TAU)}sx5_f(c,'rgba(255,255,255,.85)')}
  c.restore();c.restore()}
/* a set sail: black with red stripes, bellied forward, the raiders' claw on the main sail in bone white */
function shp_sail(c,x,yT,yB,hw,t,claw,moving){const bil=(moving?3:1.6)*Math.sin(t*1.7)+(moving?4:1),mid=(yT+yB)/2;
  const path=()=>{c.beginPath();c.moveTo(x-hw,yT+2);c.quadraticCurveTo(x-hw-5-bil*.6,mid,x-hw+5,yB);for(let i=0;i<=6;i++){const xx=lerp(x-hw+5,x+hw-5,i/6);c.quadraticCurveTo(xx-(hw-5)/6,yB+8+bil+(i%2)*2,xx,yB+(i===0||i===6?0:3))}c.quadraticCurveTo(x+hw+5+bil,mid,x+hw,yT+2);c.closePath()};
  path();fs(c,'#26222e',OUT,2.6);c.save();path();c.clip();
  c.beginPath();for(let i=-2;i<=2;i+=2){const xx=x+i*hw*.36+hw*.18;c.moveTo(xx-hw*.17,yT);c.quadraticCurveTo(xx-hw*.17+bil*.4,mid,xx-hw*.17,yB+20);c.lineTo(xx+hw*.17,yB+20);c.quadraticCurveTo(xx+hw*.17+bil*.4,mid,xx+hw*.17,yT);c.closePath()}sx5_f(c,'#6e1c1c');
  c.beginPath();c.rect(x-hw-8,yT,hw*.35,yB-yT+20);sx5_f(c,'rgba(255,255,255,.07)');c.beginPath();c.rect(x+hw*.6,yT,hw*.5,yB-yT+20);sx5_f(c,'rgba(0,0,0,.22)');
  c.beginPath();for(let k=1;k<4;k++){const y=lerp(yT,yB,k/4);c.moveTo(x-hw-6,y);c.quadraticCurveTo(x,y+3+bil*.5,x+hw+6,y)}sx5_s(c,'rgba(0,0,0,.28)',1.2);
  c.beginPath();c.moveTo(x-hw,yB+2);c.quadraticCurveTo(x,yB+10+bil,x+hw,yB+2);sx5_s(c,'rgba(255,255,255,.12)',3);c.restore();
  if(claw){const cy=mid+2;c.beginPath();for(const d of[-15,0,15]){c.moveTo(x-12+d,cy-30);c.quadraticCurveTo(x+2+d,cy-6,x-2+d*1.25,cy+26);c.quadraticCurveTo(x+7+d,cy-6,x-6+d,cy-30);c.closePath()}fs(c,'#e8dcc0',OUT,1.6)}
  /* the sheets down to the rail */
  c.beginPath();c.moveTo(x-hw+5,yB);c.lineTo(x-hw+20,shp_top(x-hw+20)-6);c.moveTo(x+hw-5,yB);c.lineTo(x+hw-20,shp_top(x+hw-20)-6);sx5_s(c,'rgba(43,33,48,.75)',1.1)}
function shp_furl(c){for(const m of SHIP_MAST){const x=m[0],y=m[2]+5,hw=m[4];c.beginPath();c.moveTo(x-hw,y-4);for(let i=0;i<=8;i++){const xx=lerp(x-hw,x+hw,i/8);c.quadraticCurveTo(xx-hw/8,y-8,xx,y-4)}
    for(let i=8;i>=0;i--){const xx=lerp(x-hw,x+hw,i/8);c.quadraticCurveTo(xx+hw/8,y+9+(i%2)*2,xx,y+6)}c.closePath();fs(c,'#2c2834',OUT,2.2);
    c.beginPath();for(let i=0;i<8;i++){const xx=lerp(x-hw,x+hw,(i+.5)/8);c.moveTo(xx-4,y+3);c.quadraticCurveTo(xx,y-2,xx+4,y+3)}sx5_s(c,'#6e1c1c',2);
    c.beginPath();for(const u of[.18,.5,.82]){const xx=lerp(x-hw,x+hw,u);c.moveTo(xx,y-7);c.lineTo(xx,y+9)}sx5_s(c,'#c9a46a',2.2)}}
function shp_deck(c){const xs=[];for(let x=-168;x<=166;x+=6)xs.push(x);
  const far=x=>shp_top(x)-shp_dp(x);
  /* the deck, from the far rail to the near one */
  c.beginPath();xs.forEach((x,i)=>i?c.lineTo(x,far(x)):c.moveTo(x,far(x)));for(let i=xs.length-1;i>=0;i--)c.lineTo(xs[i],shp_top(xs[i]));c.closePath();fs(c,'#9a6a40',OUT,2.4);
  c.save();c.clip();
  for(const k of[.2,.38,.56,.74,.9]){c.beginPath();xs.forEach((x,i)=>{const y=lerp(far(x),shp_top(x),k);i?c.lineTo(x,y):c.moveTo(x,y)});sx5_s(c,'rgba(70,40,20,.55)',1.2)}
  c.beginPath();for(let x=-150;x<150;x+=37){for(const k of[.2,.56]){const y0=lerp(far(x),shp_top(x),k),y1=lerp(far(x),shp_top(x),k+.18);c.moveTo(x+(k>.5?18:0),y0);c.lineTo(x+(k>.5?18:0),y1)}}sx5_s(c,'rgba(70,40,20,.4)',1);
  /* the far bulwark's inside */
  c.beginPath();xs.forEach((x,i)=>i?c.lineTo(x,far(x)):c.moveTo(x,far(x)));for(let i=xs.length-1;i>=0;i--)c.lineTo(xs[i],far(xs[i])+7);c.closePath();sx5_f(c,'#4a2e1a');
  c.beginPath();xs.forEach((x,i)=>i?c.lineTo(x,far(x)+7):c.moveTo(x,far(x)+7));sx5_s(c,'rgba(255,210,160,.25)',1.2);
  c.beginPath();for(let x=-150;x<=150;x+=24){if(Math.abs(x-SHIP.dx)<14)continue;c.moveTo(x,far(x));c.lineTo(x,far(x)+7)}sx5_s(c,'rgba(30,16,8,.6)',1.6);
  c.restore();
  /* the far rail, open at the door */
  c.beginPath();let on=false;for(const x of xs){if(Math.abs(x-SHIP.dx)<10){on=false;continue}on?c.lineTo(x,far(x)):c.moveTo(x,far(x));on=true}sx5_s(c,OUT,4.4);sx5_s(c,'#8a5a34',2);
  /* the hatch they climb out of */
  const hx=SHIP.dx,hy=lerp(far(hx),shp_top(hx),.5);c.beginPath();c.rect(hx-17,hy-8,34,16);fs(c,'#6b4628',OUT,2);c.beginPath();c.rect(hx-13,hy-5,26,10);sx5_f(c,'#1e120a');
  c.beginPath();c.moveTo(hx-13,hy-5);c.lineTo(hx+13,hy-5);sx5_s(c,'rgba(255,200,140,.25)',1);
  /* the stores: barrels, a coil of rope, a chest, a rack of spears */
  const barrel=(x,y,s)=>{c.save();c.translate(x,y);c.scale(s,s);rr(c,-7,-16,14,16,4);fs(c,'#8a5a30',OUT,1.8);c.beginPath();c.moveTo(-7,-12);c.lineTo(7,-12);c.moveTo(-7,-4);c.lineTo(7,-4);sx5_s(c,'#3a3036',2);c.beginPath();c.ellipse(0,-16,7,2.6,0,0,TAU);fs(c,'#a8784a',OUT,1.4);c.restore()};
  barrel(-44,lerp(far(-44),shp_top(-44),.35),1);barrel(-33,lerp(far(-33),shp_top(-33),.42),.9);barrel(132,lerp(far(132),shp_top(132),.4),.85);
  c.save();c.translate(-6,lerp(far(-6),shp_top(-6),.3));c.beginPath();c.ellipse(0,0,10,4,0,0,TAU);fs(c,'#c9a46a',OUT,1.6);c.beginPath();c.ellipse(0,0,6,2.4,0,0,TAU);sx5_s(c,'#8a6a3a',1.2);c.restore();
  c.save();c.translate(52,lerp(far(52),shp_top(52),.3));rr(c,-12,-12,24,12,2);fs(c,'#6b3a22',OUT,1.6);c.beginPath();c.rect(-12,-12,24,4);sx5_f(c,'#8a4a2a');c.beginPath();c.rect(-2,-9,4,5);sx5_f(c,'#e2b84d');c.restore();
  c.save();c.translate(96,lerp(far(96),shp_top(96),.22));for(let i=0;i<4;i++){line(c,i*4-6,0,i*4-8,-34,OUT,2.6);line(c,i*4-6,0,i*4-8,-34,'#8a5a30',1.2)}c.beginPath();for(let i=0;i<4;i++){const x=i*4-8;c.moveTo(x,-34);c.lineTo(x+1.8,-41);c.lineTo(x+2.4,-33)}fs(c,'#c8ccd8',OUT,1);line(c,-10,-8,8,-8,'#5a3a22',2);c.restore();
  /* the stern castle: a raised deck with a rail, its front wall and two lit windows */
  const sx0=-168,sx1=-98,H=30,cT=x=>shp_top(x)-H;
  c.beginPath();for(let x=sx0;x<=sx1;x+=5)x===sx0?c.moveTo(x,cT(x)-shp_dp(x)):c.lineTo(x,cT(x)-shp_dp(x));for(let x=sx1;x>=sx0;x-=5)c.lineTo(x,cT(x));c.closePath();fs(c,'#a87448',OUT,2.2);
  c.beginPath();for(let x=sx0;x<=sx1;x+=5)x===sx0?c.moveTo(x,cT(x)):c.lineTo(x,cT(x));for(let x=sx1;x>=sx0;x-=5)c.lineTo(x,shp_top(x)+2);c.closePath();fs(c,'#5e3b22',OUT,2.2);
  c.save();c.beginPath();for(let x=sx0;x<=sx1;x+=5)x===sx0?c.moveTo(x,cT(x)):c.lineTo(x,cT(x));for(let x=sx1;x>=sx0;x-=5)c.lineTo(x,shp_top(x)+2);c.closePath();c.clip();
  for(const k of[.33,.66]){c.beginPath();for(let x=sx0;x<=sx1;x+=5){const y=lerp(cT(x),shp_top(x),k);x===sx0?c.moveTo(x,y):c.lineTo(x,y)}sx5_s(c,'#2b1a10',1.2)}c.beginPath();for(let x=sx0;x<=sx1;x+=5){const y=cT(x)+3;x===sx0?c.moveTo(x,y):c.lineTo(x,y)}for(let x=sx1;x>=sx0;x-=5)c.lineTo(x,cT(x)+8);c.closePath();sx5_f(c,'#8a2a22');c.restore();
  for(const wx of[-142,-116]){const wy=lerp(cT(wx),shp_top(wx),.55);c.beginPath();c.moveTo(wx-6,wy+5);c.lineTo(wx-6,wy-3);c.quadraticCurveTo(wx,wy-9,wx+6,wy-3);c.lineTo(wx+6,wy+5);c.closePath();fs(c,'#ffd27a',OUT,1.6);line(c,wx,wy-6,wx,wy+5,'#7a4a20',1.2);line(c,wx-6,wy,wx+6,wy,'#7a4a20',1.2)}
  c.beginPath();for(let x=sx0+4;x<=sx1;x+=9){const y=cT(x)-shp_dp(x)*.15;c.moveTo(x,y);c.lineTo(x,y-9)}sx5_s(c,OUT,3);sx5_s(c,'#8a5a34',1.4);
  c.beginPath();for(let x=sx0+4;x<=sx1;x+=5){const y=cT(x)-shp_dp(x)*.15-9;x===sx0+4?c.moveTo(x,y):c.lineTo(x,y)}sx5_s(c,OUT,3.4);sx5_s(c,'#a87448',1.6);
  /* the steering oar's tiller, a drum for the rowers' stroke */
  line(c,-150,cT(-150)-shp_dp(-150)*.5,-128,cT(-128)-shp_dp(-128)*.6-6,OUT,4);line(c,-150,cT(-150)-shp_dp(-150)*.5,-128,cT(-128)-shp_dp(-128)*.6-6,'#8a5a30',2.2);
  c.save();c.translate(-78,lerp(far(-78),shp_top(-78),.45));rr(c,-9,-10,18,10,2);fs(c,'#b8261e',OUT,1.6);c.beginPath();c.ellipse(0,-10,9,3,0,0,TAU);fs(c,'#e8dcc0',OUT,1.4);c.restore();
  /* the lantern's iron arm over the stern */
  c.beginPath();c.moveTo(-168,shp_top(-168)-H-4);c.quadraticCurveTo(-176,-140,-196,-150);sx5_s(c,OUT,4);sx5_s(c,'#3a3036',2);
  c.save();c.translate(-196,-140);line(c,0,-12,0,-8,OUT,2);c.beginPath();c.moveTo(-6,-8);c.lineTo(6,-8);c.lineTo(5,6);c.lineTo(-5,6);c.closePath();fs(c,'#ffd27a',OUT,1.8);line(c,0,-8,0,6,'#3a3036',1.2);c.beginPath();c.moveTo(-7,-8);c.lineTo(0,-14);c.lineTo(7,-8);c.closePath();fs(c,'#3a3036',OUT,1.4);c.restore()}
function shp_mast(c){for(const m of SHIP_MAST){const x=m[0],base=shp_top(x)-shp_dp(x)*.5;
    /* shrouds from the masthead to both rails */
    c.beginPath();for(const d of[-40,-26,-12]){const xx=x+d*(m[4]/80);c.moveTo(x,m[2]+8);c.lineTo(xx,shp_top(xx)-shp_dp(xx)-2)}sx5_s(c,'rgba(43,33,48,.45)',1.1);
    c.beginPath();for(const d of[12,26,40]){const xx=x+d*(m[4]/80);c.moveTo(x,m[2]+8);c.lineTo(xx,shp_top(xx)-1)}sx5_s(c,'rgba(43,33,48,.75)',1.3);
    c.beginPath();for(let y=m[2]+30;y<base-12;y+=16){const k=(y-m[2]-8)/(base-m[2]-8);c.moveTo(x+12*k*(m[4]/80),y);c.lineTo(x+40*k*(m[4]/80),y)}sx5_s(c,'rgba(43,33,48,.45)',1);
    sx5_bars(c,[[x,base,x,m[1]]],5.4,'#6b4526');line(c,x-1.6,base-6,x-1.6,m[1]+4,'rgba(255,220,170,.3)',1.2);
    /* the yard */
    sx5_bars(c,[[x-m[4]-6,m[2],x+m[4]+6,m[2]]],3.6,'#5a3a22');c.beginPath();c.moveTo(x-m[4]-6,m[2]);c.lineTo(x,m[1]+6);c.lineTo(x+m[4]+6,m[2]);sx5_s(c,'rgba(43,33,48,.6)',1.1)}
  /* the crow's nest on the main mast */
  const x=SHIP_MAST[0][0],y=SHIP_MAST[0][1]+22;c.beginPath();c.moveTo(x-11,y-8);c.lineTo(x+11,y-8);c.lineTo(x+8,y+5);c.lineTo(x-8,y+5);c.closePath();fs(c,'#7a5232',OUT,1.8);c.beginPath();c.moveTo(x-10,y-4);c.lineTo(x+10,y-4);sx5_s(c,'#4a2e1a',1.2);
  /* the stays: masthead to stern, to the fore mast, to the dragon's neck */
  c.beginPath();c.moveTo(SHIP_MAST[0][0],SHIP_MAST[0][1]+4);c.lineTo(-166,shp_top(-166)-40);c.moveTo(SHIP_MAST[0][0],SHIP_MAST[0][1]+10);c.lineTo(SHIP_MAST[1][0],SHIP_MAST[1][1]+8);
  c.moveTo(SHIP_MAST[1][0],SHIP_MAST[1][1]+4);c.lineTo(176,-120);c.moveTo(SHIP_MAST[1][0],SHIP_MAST[1][2]+20);c.lineTo(166,-96);sx5_s(c,'rgba(43,33,48,.8)',1.3)}
function shp_hull(c){const xs=[];for(let x=-168;x<=166;x+=4)xs.push(x);
  const hull=()=>{c.beginPath();xs.forEach((x,i)=>i?c.lineTo(x,shp_top(x)):c.moveTo(x,shp_top(x)));for(let i=xs.length-1;i>=0;i--)c.lineTo(xs[i],Math.max(shp_top(xs[i])+2,shp_bot(xs[i])));c.closePath()};
  hull();fs(c,'#6b4628',OUT,3);c.save();hull();c.clip();
  const band=(k0,k1,col)=>{c.beginPath();xs.forEach((x,i)=>{const y=lerp(shp_top(x),shp_bot(x),k0);i?c.lineTo(x,y):c.moveTo(x,y)});for(let i=xs.length-1;i>=0;i--)c.lineTo(xs[i],lerp(shp_top(xs[i]),shp_bot(xs[i]),k1)+1);c.closePath();sx5_f(c,col)};
  band(0,.22,'#8a2a22');band(.6,1.1,'#4e321c');
  for(const k of[.22,.4,.58,.76]){c.beginPath();xs.forEach((x,i)=>{const y=lerp(shp_top(x),shp_bot(x),k);i?c.lineTo(x,y):c.moveTo(x,y)});sx5_s(c,'#2b1a10',1.6);
    c.beginPath();xs.forEach((x,i)=>{const y=lerp(shp_top(x),shp_bot(x),k)+1.8;i?c.lineTo(x,y):c.moveTo(x,y)});sx5_s(c,k<.3?'rgba(255,170,150,.35)':'rgba(255,210,160,.2)',1.1)}
  const RV=[];for(let x=-150;x<=150;x+=11)for(const k of[.31,.67])RV.push([x+(k>.5?5:0),lerp(shp_top(x),shp_bot(x),k),.9]);sx5_dots(c,RV,'#c9a46a');
  /* the oar ports */
  sx5_dots(c,(()=>{const P=[];for(let x=-110;x<=110;x+=22)P.push([x,shp_top(x)+19,3.4,2.6]);return P})(),'#1e120a');
  /* the sea along its foot */
  c.beginPath();c.rect(-220,0,440,60);sx5_f(c,'rgba(40,140,178,.6)');c.beginPath();c.rect(-220,0,440,3);sx5_f(c,'rgba(200,240,255,.35)');
  c.restore();hull();sx5_s(c,OUT,3);
  c.beginPath();xs.forEach((x,i)=>i?c.lineTo(x,shp_top(x)+.5):c.moveTo(x,shp_top(x)+.5));sx5_s(c,OUT,5);sx5_s(c,'#9a6a3c',2.4);
  /* the shields along the rail, each painted its own way, an iron boss */
  const SH=[];for(let x=-126;x<=126;x+=18)SH.push(x);const CS=[['#b8261e','#e8dcc0'],['#e8dcc0','#b8261e'],['#26222e','#b8261e'],['#e2b84d','#26222e']];
  c.beginPath();for(const x of SH){const y=shp_top(x)+5;c.moveTo(x+9.6,y);c.ellipse(x,y,9.6,9.6,0,0,TAU)}sx5_s(c,OUT,4.6);
  SH.forEach((x,i)=>{const y=shp_top(x)+5,C=CS[i%4];c.beginPath();c.ellipse(x,y,9.6,9.6,0,0,TAU);sx5_f(c,C[0]);c.save();c.beginPath();c.ellipse(x,y,9.6,9.6,0,0,TAU);c.clip();c.beginPath();
    if(i%4===0){c.moveTo(x,y);c.arc(x,y,10,-Math.PI/2,0);c.closePath();c.moveTo(x,y);c.arc(x,y,10,Math.PI/2,Math.PI);c.closePath()}else if(i%4===1){for(let k=0;k<3;k++){const a=k*TAU/3+.3;c.moveTo(x,y);c.arc(x,y,10,a,a+.55);c.closePath()}}
    else if(i%4===2){c.rect(x-2.6,y-10,5.2,20)}else{c.moveTo(x-10,y);c.quadraticCurveTo(x,y-5,x+10,y);c.quadraticCurveTo(x,y+5,x-10,y)}sx5_f(c,C[1]);c.restore()});
  c.beginPath();for(const x of SH){const y=shp_top(x)+5;c.moveTo(x+8.6,y);c.ellipse(x,y,8.6,8.6,0,0,TAU)}sx5_s(c,'rgba(43,33,48,.7)',1.3);
  c.beginPath();for(const x of SH){const y=shp_top(x)+5;c.moveTo(x+3,y);c.ellipse(x,y,3,3,0,0,TAU)}fs(c,'#9aa0b0',OUT,1.2);sx5_dots(c,SH.map(x=>[x-.9,shp_top(x)+4,1]),'#f0f2f8');
  /* the stern: a tail curling up and back */
  c.beginPath();c.moveTo(-164,-74);c.quadraticCurveTo(-180,-100,-188,-118);c.quadraticCurveTo(-196,-138,-182,-142);c.quadraticCurveTo(-170,-144,-172,-132);c.quadraticCurveTo(-174,-125,-181,-127);sx5_s(c,OUT,11);sx5_s(c,'#6b4628',7.4);
  c.beginPath();c.moveTo(-168,-80);c.quadraticCurveTo(-180,-100,-186,-116);sx5_s(c,'rgba(255,200,150,.3)',1.6);
  c.beginPath();for(const q of[[-178,-96],[-184,-108],[-189,-121]]){c.moveTo(q[0]+2.4,q[1]);c.lineTo(q[0]+8,q[1]-5);c.lineTo(q[0]+4,q[1]-6.6)}fs(c,'#b8261e',OUT,1.2);
  /* the prow: a dragon's neck rising to a snarling head, a red crest, a gold eye */
  c.beginPath();c.moveTo(160,-80);c.quadraticCurveTo(178,-110,172,-132);c.quadraticCurveTo(170,-148,184,-154);sx5_s(c,OUT,15);sx5_s(c,'#6b4628',11);
  c.beginPath();c.moveTo(166,-88);c.quadraticCurveTo(179,-112,175,-132);sx5_s(c,'rgba(40,20,10,.4)',3);
  c.beginPath();for(const q of[[158,-98],[156,-112],[157,-126],[162,-140]]){c.moveTo(q[0]+4,q[1]+5);c.lineTo(q[0]-8,q[1]+2);c.lineTo(q[0]+3,q[1]-5.6)}fs(c,'#b8261e',OUT,1.4);
  c.beginPath();for(const y of[-94,-106,-118]){c.moveTo(168+(y+94)*-.12,y);c.quadraticCurveTo(173,y+4,178,y-1)}sx5_s(c,'rgba(40,20,10,.5)',1.4);
  c.save();c.translate(184,-154);c.scale(1.75,1.75);
  c.beginPath();c.moveTo(-6,2);c.quadraticCurveTo(-7,-8,1,-9);c.lineTo(15,-6.4);c.quadraticCurveTo(18,-5.4,17,-3);c.lineTo(5,-1.4);c.lineTo(15,2.6);c.quadraticCurveTo(14,5.4,10,5);c.lineTo(-1,5.6);c.quadraticCurveTo(-5,6,-6,2);c.closePath();fs(c,'#7a5232',OUT,1.4);
  c.beginPath();c.moveTo(5,-1.4);c.lineTo(15,2.6);c.lineTo(14.4,1.2);c.lineTo(5.4,-.4);c.closePath();c.moveTo(5,-1.4);c.lineTo(17,-3);c.lineTo(16,-2);c.closePath();sx5_f(c,'#8a1a16');
  c.beginPath();for(const x of[8,11,14]){c.moveTo(x,-2.4);c.lineTo(x+.8,-.2);c.lineTo(x+1.6,-2.6)}for(const x of[8.6,11.6]){c.moveTo(x,1.6);c.lineTo(x+.8,-.6);c.lineTo(x+1.6,1.8)}sx5_f(c,'#f3ead2');
  c.beginPath();c.moveTo(-2,-7);c.quadraticCurveTo(-8,-12,-14,-10);c.quadraticCurveTo(-8,-9,-4,-4);c.closePath();c.moveTo(0,-8.4);c.quadraticCurveTo(-3,-15,-9,-17);c.quadraticCurveTo(-4,-12,-1.6,-6);c.closePath();fs(c,'#f3ead2',OUT,.9);
  c.beginPath();c.ellipse(4,-5.2,2.4,1.8,-.2,0,TAU);fs(c,'#ffd23a',OUT,.8);sx5_dots(c,[[4.6,-5.2,.7,1.2]],'#1b1020');glow(c,4,-5.2,7,'255,200,80',.35);
  c.beginPath();c.moveTo(-3,-6.4);c.lineTo(9,-7.2);sx5_s(c,'rgba(255,220,170,.4)',.8);sx5_dots(c,[[15.6,-5.6,.7]],'#2b1a10');c.restore()}
