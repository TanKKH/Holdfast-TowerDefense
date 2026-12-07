/* ================= how things die, and the walk in and out of sight ================= */
/* the killing blow says how it died (hurt's fifth argument, kept in e.how; howOf guesses from the blow and the walker's state when it is not said):
     blood   arrows, blades, soldiers, the hero, bolts, the crack: it topples over where it stood (backwards, mostly), blood runs out under it, it lies a moment
             and fades. A flyer drops out of the sky turning over. A boss falls slowly and the ground shakes.
     blast   kegs, meteors, boulders, a Sapper's own keg (crush: the Crusher's block, the rolling boulder): the body bursts into pieces of its own picture that
             fly, spin, bounce and lie. A Rockslinger (wood) always breaks apart, without blood. A boss is too big to burst: it falls.
     fire    burning, the sun beam, pitch, the Earthsplitter: it turns black, smoulders, and crumbles from the head down into a heap of ash that blows away.
     zap     lightning (the Moonwell, the witch's storm): it flickers white-blue, then chars and crumbles like fire.
     ice     the frost bolt, the cold star, the avalanche: it turns to ice and shatters.
     arcane  the witch's hex and bottles, the lantern, marsh gas: it lifts a little and dissolves from the feet up into motes of the spell's colour.
     gone    swallowed, or walked off the end of the road: nothing is left.
   In the hollowed world Gore.kill sprays and throws the gibs; the falling body is stamped into the ground where it lands, and a body that will get up
   (a Night corpse) appears only when it has landed (showAt).
   A tower falls by what brought it down (t.lastKind, kept by hurtTower): blown apart by a Sapper, a boulder or a burst; burned down when it was burning or a
   wyvern's breath did it (it chars, flames, and crumbles from the top); shattered by the giant's ice; otherwise it cracks, leans and breaks apart as it topples.
   The rubble is drawn under it.
   Bodies and pieces are pictures: the thing is drawn once into a small canvas when it dies (enemies from the horde's own picture cache) and that picture,
   or pieces cut from it, is what moves. A handful of draws each, for a second or two. Marks on the ground (blood, ash, frost) are G.decals, one fill per
   colour and fade step. Classic cuts fewer pieces. */

/* ---------- the side roads: a walker on a road that comes in by the left or right edge starts beyond the edge of sight (on a wide screen, beyond the side
   strip) and walks in along the straight road painted there; one that gets through walks on until it is out of sight. The road's own length and every
   timing stay the same: the walk in is time added in front (each is sent off early by the time it takes, spawnLead), and lives are lost at the same point ---------- */
const PRE_MAX=30;
/* where a road leaves the field and which way: first = the start. side: it leaves by the left or right edge (as roadExt paints it on) */
function pathEnd(p,first){const k=first?'_u0':'_u1';if(p[k])return p[k];const a=p.pts,n=a.length,e=first?a[0]:a[n-1],f=first?a[Math.min(10,n-1)]:a[Math.max(0,n-11)];
  let ux=e[0]-f[0],uy=e[1]-f[1];const l=Math.hypot(ux,uy)||1;ux/=l;uy/=l;return p[k]={x:e[0],y:e[1],ux,uy,side:!(e[0]>4&&e[0]<FW-4)&&Math.abs(ux)>=.25}}
/* a point before the road's start (d<0) or past its end (d>len), straight on */
function pathOut(p,d,o){const before=d<0,E=pathEnd(p,before),q=before?-d:d-p.len;o.x=E.x+E.ux*q;o.y=E.y+E.uy*q;o.tx=before?-E.ux:E.ux;o.ty=before?-E.uy:E.uy;return o}
/* where the exit posts and the wave skull stand. On a road that leaves by the left or right edge the posts stand 70 inside the edge of sight and the skull
   56 inside it, following the road on past the field's end as it is painted (on a 16:9 screen: 104 short of the road's end, 96 from its start); a road
   that leaves by the top or bottom keeps those 16:9 places. Worked out again whenever the screen's shape changes (L._ox). p.exitD is where a road's posts
   stand: past the field's end (len - LEAK) a walker can no longer be touched (e.thru) and its lives go when it is 52 past its posts */
function edgeMarks(L){if(L._ox===OX&&L.posts)return;L._ox=OX;L.posts=[];L.exits=[];const o={};
  for(const q of L.P){const E=pathEnd(q,false);let d=q.len-104;if(E.side){const tx=E.ux>0?FW+OX-70:-OX+70;d=Math.max(d,q.len+(tx-E.x)/E.ux)}q.exitD=d;if(q.noExit)continue;
    if(d>q.len)pathOut(q,d,o);else pathAt(q,d,o);if(L.exits.some(r=>d2(r[0],r[1],o.x,o.y)<900))continue;L.exits.push([o.x,o.y]);const nx=-o.ty,ny=o.tx;L.posts.push({x:o.x+nx*42,y:o.y+ny*42},{x:o.x-nx*42,y:o.y-ny*42})}
  L.entries=L.P.map(q=>{const E=pathEnd(q,true);let d=96;if(E.side){const tx=E.ux<0?-OX+56:FW+OX-56;d=Math.min(d,-(tx-E.x)/E.ux)}
    if(d<0)pathOut(q,d,o);else pathAt(q,d,o);return{x:clamp(o.x,40-OX,FW+OX-40),y:clamp(o.y,92,FH-60)}})}
const leakD=p=>Math.max(p.len-LEAK,(p.exitD==null?p.len-104:p.exitD)+52);
/* how far before the start a walker of this kind begins: beyond the edge of sight by its own width and some */
function preDist(p,D){const E=pathEnd(p,true);if(!E.side)return 0;const m=D.r+40,tx=E.ux<0?-OX-m:FW+OX+m;return Math.max(0,(tx-E.x)/E.ux)}
const preSpd=D=>D.spd*G.mod.spd*(G.moon?moonPace(D):1);
function spawnLead(s){if(s.b!=null)return 0;const P=G.L.P;let i=s.p;if(i<0){if(s.pr==null)s.pr=typeof randRoad==='function'?randRoad():(rand()*P.length)|0;i=s.pr}const p=P[i];if(!p)return 0;const D=EDEF(s.type);return preDist(p,D)/preSpd(D)}
/* a wave's walkers are sent off early by the time each takes to walk in (ld); the first of them cannot leave before the wave is called, so the whole batch
   is put back by the same few seconds (sh: the longest walk in that would have had to start before then), which keeps the gaps between them as written.
   On a 16:9 screen that is a fifth of a second; on a 21:9 phone about as long as the walk across the side strip */
function spawnPlan(){let nw=-1;for(const s of G.spawns)if(s.ld==null){s.ld=spawnLead(s);nw=Math.max(nw,s.ld-(s.t-G.waveT),0)}if(nw<0)return;for(const s of G.spawns)if(s.sh==null)s.sh=nw}
/* through, and on out of sight */
function walkOut(e,dt){const v=Math.max(14,e.v||e.def.spd*G.mod.spd),k=Math.exp(-6*dt);e.d+=v*dt;e.walk+=v*dt*.2;e.state='walk';e.ex*=k;e.ey*=k;place(e);
  const m=e.def.r+40;if(e.x<-OX-m||e.x>FW+OX+m||e.y<-m-e.def.h||e.y>FH+m||e.deadT>30||(!pathEnd(e.path,false).side&&e.d>e.path.len+20))e.outDone=true}

/* ---------- how it died, when the blow did not say ---------- */
function howOf(e,kind){if(e.frozen&&e.stunT>0)return'ice';if(e.burnT>0||G.time-(e.charT==null?-9:e.charT)<.3)return'fire';return kind==='magic'?'arcane':'blood'}

const DIE=(()=>{
  const STY={blood:'blood',blast:'blast',crush:'blast',fire:'fire',ice:'ice',zap:'zap',snap:'zap',hex:'arcane',lantern:'arcane',gas:'arcane',arcane:'arcane'};
  const COL={zap:'190,230,255',snap:'215,175,255',lantern:'190,255,150',gas:'190,225,100',arcane:'215,190,255'};
  const RED=['#a3121a','#c81e24','#7a0d12','#8e1016'],ASH=['#3b3634','#57514d','#2a2625','#6e6762','#474140'],EMB=['#ffb347','#ff7a2e','#ffd27a'];
  let bx=0,by=0,bt=-9;
  /* canvases are kept and used again */
  const pool=[];function cvs(w,h){const c=pool.pop()||document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c}
  function free(o){const put=c=>{if(c&&pool.length<48)pool.push(c)};if(o.s)put(o.s.cv);put(o.alt);put(o.glw);if(o.ps)for(const p of o.ps)put(p.cv);o.s=o.alt=o.glw=o.ps=null}
  const res=()=>Math.min((World.k||1)*CAM.z,3),lv=()=>GFX.lv|0;
  /* the enemy as it stands, into a picture. b is its box in its own art's units; sc turns those into the field's */
  function snapE(e){const D=e.def,toad=e.toadT>0,f=NEW_ART[e.type],art=toad?TOAD_ART:(DEAD?ZOMBIE_ART:ENEMY_ART)[e.type],sc=ES*(D.sc||1);
    const b=toad?{x:-28,y:-38,w:56,h:46}:f?sprBox(e.type,DEAD,f,D):{x:-D.r/sc*2.4-12,y:-D.h/sc*1.4-14,w:D.r/sc*4.8+24,h:D.h/sc*1.4+22},R=res()*sc,cv=cvs(b.w*R,b.h*R),x=cv.getContext('2d');
    x.setTransform(R,0,0,R,-b.x*R,-b.y*R);SPR_ON=true;try{art&&art(x,0,0,e.t,e)}catch(er){}finally{SPR_ON=false}return{cv,b,sc,R}}
  /* the tower as it stood (no shaking, no flames, no scaffold) */
  function snapT(t){const top=t.def.top[t.lvl-1],hw=Math.min(70,Math.max(42,top*.66)),b={x:-hw-10,y:-top-48,w:2*hw+20,h:top+64},R=res(),cv=cvs(b.w*R,b.h*R),x=cv.getContext('2d');
    const keep=[t.shakeT,t.burnT,t.fixT,t.scafT,t.ward,t.fire,t.pop,t.buildT];t.shakeT=t.burnT=t.fixT=t.scafT=t.ward=t.fire=t.pop=0;t.buildT=1;
    x.setTransform(R,0,0,R,-b.x*R,-b.y*R);try{towerBody(x,t)}catch(er){}finally{[t.shakeT,t.burnT,t.fixT,t.scafT,t.ward,t.fire,t.pop,t.buildT]=keep}return{cv,b,sc:1,R,hw,top}}
  /* the same picture burnt black with glowing cracks, turned to ice, or washed in a colour (the colour only where the picture is) */
  function tint(s,mode,col){const w=s.cv.width,h=s.cv.height,cv=cvs(w,h),x=cv.getContext('2d');x.drawImage(s.cv,0,0);x.globalCompositeOperation='source-atop';
    if(mode==='char'){x.fillStyle='rgba(26,18,16,.9)';x.fillRect(0,0,w,h);x.lineCap='round';x.lineJoin='round';x.beginPath();
      for(let i=0;i<8;i++){let px=vrand(w*.2,w*.8),py=vrand(h*.15,h*.92);x.moveTo(px,py);for(let j=0;j<3;j++){px+=vrand(-w*.13,w*.13);py+=vrand(-h*.1,h*.1);x.lineTo(px,py)}}
      x.strokeStyle='rgba(255,110,30,.95)';x.lineWidth=Math.max(1.2,w/55);x.stroke();x.strokeStyle='rgba(255,225,150,.95)';x.lineWidth=Math.max(.6,w/150);x.stroke()}
    else if(mode==='ice'){x.fillStyle='rgba(165,222,255,.66)';x.fillRect(0,0,w,h);const g=x.createLinearGradient(0,0,w*.7,h);g.addColorStop(0,'rgba(255,255,255,.7)');g.addColorStop(.45,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(110,180,255,.35)');x.fillStyle=g;x.fillRect(0,0,w,h);
      x.strokeStyle='rgba(255,255,255,.85)';x.lineWidth=Math.max(1,w/90);x.beginPath();for(let i=0;i<5;i++){const px=vrand(w*.25,w*.75),py=vrand(h*.2,h*.85);x.moveTo(px,py);x.lineTo(px+vrand(-w*.15,w*.15),py+vrand(-h*.12,h*.12))}x.stroke()}
    else{x.fillStyle=`rgba(${col},.82)`;x.fillRect(0,0,w,h)}
    return cv}
  /* the picture where the thing stood: ang turns it about the foot, lift raises it, ct and cb crop it from the top and the bottom (0..1) */
  function body(c,o,img,al,ang,lift,ct,cb,dx,rag){const s=o.s,b=s.b,w=img.width,h=img.height,y0=Math.round(h*(ct||0)),y1=Math.round(h*(1-(cb||0)));if(y1-y0<1||al<=.01)return;
    c.save();c.globalAlpha=Math.min(1,al);c.translate(o.x+(dx||0),o.y-(lift||0));if(ang)c.rotate(ang);c.scale(o.face*s.sc,s.sc);
    /* crumbling: the top edge is broken, not cut straight */
    if(rag!=null&&ct>0){const yc=b.y+b.h*ct,A=b.h*.06,x0=b.x-2,ww=b.w+4;c.beginPath();c.moveTo(x0,b.y+b.h+4);for(let i=0;i<=12;i++)c.lineTo(x0+ww*i/12,yc+A*Math.sin(rag+i*2.3)+A*.7*Math.sin(rag*1.7+i*5.1));c.lineTo(x0+ww,b.y+b.h+4);c.closePath();c.clip();c.drawImage(img,b.x,b.y,b.w,b.h)}
    else c.drawImage(img,0,y0,w,y1-y0,b.x,b.y+b.h*y0/h,b.w,b.h*(y1-y0)/h);c.restore()}
  /* cut a picture into cols x rows pieces with ragged edges. rx, ry: each piece's middle from the foot, in the field's units (not mirrored); fy: 0 top row .. 1 bottom */
  function cut(s,img,cols,rows,jit){const w=img.width,h=img.height,N=[];for(let j=0;j<=rows;j++){const r=[];for(let i=0;i<=cols;i++){const ex=i===0||i===cols,ey=j===0||j===rows;r.push([i/cols*w+(ex?0:vrand(-jit,jit)*w/cols),j/rows*h+(ey?0:vrand(-jit,jit)*h/rows)])}N.push(r)}
    const out=[];for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const q=[N[j][i],N[j][i+1],N[j+1][i+1],N[j+1][i]];let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const p of q){x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1])}
      x0=Math.floor(x0);y0=Math.floor(y0);const pw=Math.ceil(x1-x0)+1,ph=Math.ceil(y1-y0)+1,cv=cvs(pw,ph),x=cv.getContext('2d');x.beginPath();x.moveTo(q[0][0]-x0,q[0][1]-y0);for(let k=1;k<4;k++)x.lineTo(q[k][0]-x0,q[k][1]-y0);x.closePath();x.clip();x.drawImage(img,-x0,-y0);
      const k=s.sc/s.R;out.push({cv,w:pw*k,h:ph*k,rx:(x0+pw/2)*k+s.b.x*s.sc,ry:(y0+ph/2)*k+s.b.y*s.sc,fx:(i+.5)/cols-.5,fy:rows>1?j/(rows-1):1,x:0,y:0,vx:0,vy:0,gy:0,dg:0,a:0,va:0,b:0,rest:false})}
    return out}
  /* a piece falls, spins, bounces twice at most and lies */
  function stepP(o,p,dt,g){if(p.rest)return;p.vy+=g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt+p.dg*dt;p.gy+=p.dg*dt;p.a+=p.va*dt;const gy=p.gy-Math.min(p.w,p.h)*.3;
    if(p.y>=gy&&p.vy>0){p.y=gy;if(p.vy<90||p.b>=2){p.rest=true;p.vx=p.vy=p.va=p.dg=0;if(o.land)o.land(o,p)}else{p.vy*=-.3;p.vx*=.5;p.va*=.45;p.dg*=.4;p.b++;if(o.thud)o.thud(o,p)}}}
  function drawP(c,o,p,al){if(al<=.01)return;c.save();c.globalAlpha=Math.min(1,al);c.translate(p.x,p.y);c.rotate(p.a);c.scale(o.face,1);c.drawImage(p.cv,-p.w/2,-p.h/2,p.w,p.h);c.restore()}
  /* marks on the ground */
  function decal(k,x,y,r,life,grow){const L=G.decals;if(!L)return;if(L.length>70)L.shift();const d={k,x,y,r,t0:G.time,life,grow:grow||0,sp:[]};
    const n=k==='blood'?3+(vrand()*3|0):k==='ash'?4:3;for(let i=0;i<n;i++){const a=vrand(TAU),q=r*vrand(.9,1.7),z=r*vrand(.12,.3);d.sp.push(Math.cos(a)*q,Math.sin(a)*q*.45,z)}L.push(d);return d}
  const cnt=n=>Math.min(14,Math.floor(n)+(vrand()<n%1?1:0));
  const drops=(x,y,n,dir,v)=>{for(let i=0;i<n;i++)part(x+vrand(-3,3),y+vrand(-4,4),dir*vrand(20,v)+vrand(-35,35),vrand(-180,-60),vrand(.35,.6),vrand(1.5,2.8),vpick(RED),'drop')};
  const dust=(x,y,n,r,col)=>{for(let i=0;i<n;i++){const a=vrand(TAU);part(x+Math.cos(a)*r*vrand(.2,1),y+Math.sin(a)*r*.35,Math.cos(a)*vrand(10,40),vrand(-30,-6),vrand(.6,1.1),vrand(5,10),col||'rgba(170,150,125,.55)','smoke')}};

  /* ----- enemies ----- (a hex or Storm spire kill plays the star and the lightning sounds at about a third and a half volume) */
  function enemy(e,corpse,nb,snap){const how=e.how||'blood';if(how==='gone'||!G.dying)return;const D=e.def;
    if(G.dying.length>=70){dust(e.x,e.y-D.h*.4,3,D.r,'rgba(200,190,180,.6)');if(corpse)corpse.showAt=0;return}   /* a whole horde at once (the last king falls): the rest just go up in a puff */let st=STY[how]||'blood';
    if(G.dead&&nb&&!corpse){if(Night.charred(e)&&st!=='zap'&&st!=='ice'&&st!=='arcane')st='fire';else if(D.burst)st='blast'}   /* the long night burned it to ash, or burst it */
    if(corpse)st='blood';if(D.siege&&st==='blood')st='blast';if(D.boss&&st==='blast')st='blood';
    const s=snap||snapE(e),o={rs:vrand(TAU),st,how,x:e.x,y:e.y,face:e.face||1,lift:D.fly?46-Math.sin(e.t*3)*4:0,D,s,t:0,boss:!!D.boss,fly:!!D.fly,corpse,stamp:G.dead&&!nb&&!D.fly,vx:D.fly?(e.face||1)*D.spd*.5:0,live:!G.dead};
    o.col=how==='hex'?hexCol(e.loomN|0):COL[how]||COL.arcane;
    const big=o.boss?1.6:1;
    if(st==='blood'){o.fd=vrand()<.72?-o.face:o.face;o.ang=o.fd*vrand(1.32,1.62);o.T=o.fly?.6:o.boss?.85:.42;o.life=o.boss?4:2.5;
      if(corpse){corpse.rot=o.ang;corpse.showAt=G.time+o.T+(o.fly?0:.04)}
      if(o.live&&!D.siege)drops(e.x,aimY(e),o.boss?16:8,o.fd,130)}
    else if(st==='blast'){const k=lv()?1:0,ps=o.ps=cut(s,s.cv,2,o.boss?4:3-(k?0:1),.38);let dx=e.x-bx,dy=e.y-by,l=Math.hypot(dx,dy);if(G.time-bt>.25||l>170||l<1){dx=vrand(-1,1);dy=vrand(-.3,.3);l=Math.hypot(dx,dy)||1}dx/=l;dy/=l;
      const crush=how==='crush';for(const p of ps){const sp=crush?vrand(50,130):vrand(90,210);p.x=e.x+p.rx*o.face;p.y=e.y-o.lift+p.ry;p.vx=dx*sp*.8+p.fx*o.face*vrand(70,170)+vrand(-25,25);p.vy=crush?-vrand(30,130):-vrand(150,310)*(.6+.6*(1-p.fy));p.dg=dy*sp*.3+vrand(-14,14);p.gy=e.y+vrand(-4,9);p.va=vrand(-15,15)}
      o.life=2;o.g=900;if(D.siege){for(let i=0;i<10;i++)part(e.x+vrand(-12,12),e.y-vrand(4,24),vrand(-110,110),vrand(-220,-60),vrand(.6,1),vrand(3,6),vpick(['#8c5c30','#5b3a22','#b57d47','#3a2c22']),'chunk')}
      else if(o.live){drops(e.x,aimY(e),12,dx>0?1:-1,170);if(crush)decal('blood',e.x,e.y+2,D.r*1.3,5,.25)}
      dust(e.x,e.y-6,3,D.r,'rgba(70,60,60,.5)');o.land=(o,p)=>{if(vrand()<.45){if(o.live&&!o.D.siege)decal('blood',p.x,p.gy+2,vrand(3,6),4,.3);else if(G.dead)Gore.splat(p.x,p.gy+2,vrand(3,6))}}}
    else if(st==='fire'||st==='zap'){o.alt=tint(s,'char');if(st==='zap'){o.glw=tint(s,'col',o.col);if(how!=='snap'||!SFX.play('shot_well',e.x,{vol:.45}))SFX.zap()}o.m=o.boss?1.5:1;o.z=st==='zap'?.32:0;o.life=o.z+1.6*o.m}
    else if(st==='ice'){o.alt=tint(s,'ice');o.life=1.5;SFX.freeze()}
    else if(st==='arcane'){o.glw=tint(s,'col',o.col);o.life=o.boss?1.8:1.1;fx({k:'ring',x:e.x,y:e.y,r0:6,r1:D.r*2.4,life:.45,col:o.col,lw:3});if(how!=='hex'||!SFX.play('star',e.x,{vol:.35}))SFX.star()}
    G.dying.push(o)}

  /* ----- the Muster yard's men die like the enemy does, by what struck them.
     Their picture is their own art as it stood; a blast or a boulder blows them apart, fire burns them to ash, ice shatters them, anything else knocks them over ----- */
  function troop(u){if(!G.dying||!u.kind||u.lastKind==='gone')return;const lk=u.lastKind||'',how=lk==='sap'||lk==='rock'?'blast':lk==='fire'?'fire':lk==='ice'?'ice':'blood';
    const b={x:-34,y:-70,w:68,h:76},sc=.82,R=res()*sc,cv=cvs(b.w*R,b.h*R),x=cv.getContext('2d');x.setTransform(R,0,0,R,-b.x*R,-b.y*R);
    try{const A=(DEAD?DTROOP_ART:TROOP_ART)[u.kind];if(A)A(x,0,0,G.time+u.i,u.shot||null)}catch(er){}
    const fake={how,def:{h:(u.def.top[0]||40)*.95,r:9,spd:0},x:u.x,y:u.y,face:u.face||1,t:G.time,loomN:0};
    enemy(fake,null,false,{cv,b,sc,R})}

  /* ----- towers ----- */
  function tower(t){if(!G.dying)return;const lk=t.lastKind||'';const st=lk==='sap'||lk==='rock'?'blast':t.burnT>0||lk==='fire'?'burn':t.frozT>0||lk==='ice'?'ice':'fall';
    const s=snapT(t),o={rs:vrand(TAU),tw:true,st,x:t.x,y:t.y,face:1,lift:0,s,t:0,hw:s.hw,top:s.top,live:!G.dead,g:1050};
    const rows=lv()?4:3,cols=t.def.temp?2:3;
    if(st==='blast'){const ps=o.ps=cut(s,s.cv,cols,rows,.34);for(const p of ps){p.x=t.x+p.rx;p.y=t.y+p.ry;p.vx=(p.rx/o.hw)*vrand(130,270)+vrand(-40,40);p.vy=-vrand(200,430)*(.45+.8*(1-p.fy));p.va=vrand(-11,11);p.dg=vrand(-16,30);p.gy=t.y+vrand(-8,16)}
      o.life=2.6;SFX.boom();fx({k:'flash',x:t.x,y:t.y-o.top*.4,r:o.top*.9,life:.2});for(let i=0;i<14;i++)part(t.x+vrand(-20,20),t.y-vrand(0,o.top*.7),vrand(-120,120),vrand(-200,-40),vrand(.4,.8),vrand(3,6),vpick(EMB),'dot');
      for(let i=0;i<10;i++)part(t.x+vrand(-24,24),t.y-vrand(0,o.top*.8),vrand(-30,30),vrand(-70,-25),vrand(1,1.8),vrand(10,18),'rgba(40,34,38,.6)','smoke')}
    else if(st==='burn'){o.alt=tint(s,'char');o.life=2.4}
    else if(st==='ice'){o.alt=tint(s,'ice');o.life=2.3;SFX.freeze()}
    else{o.L=vrand()<.5?-1:1;o.px=o.L*o.hw*.5;o.life=2.8;o.cr=[];for(let i=0;i<3;i++){let x=vrand(-o.hw*.5,o.hw*.5),y=-o.top*vrand(.55,.95);const q=[x,y];for(let j=0;j<4;j++){x+=vrand(-9,9);y+=o.top*vrand(.08,.16);q.push(x,y)}o.cr.push(q)}
      dust(t.x,t.y,6,o.hw)}
    G.dying.push(o)}

  /* ----- moving them on ----- */
  function tick(dt){const L=G.dying;if(!L)return;
    for(let i=L.length-1;i>=0;i--){const o=L[i];o.t+=dt;const t=o.t;
      if(o.tw)tickT(o,dt,t);else tickE(o,dt,t);
      if(o.t>=o.life||o.done){free(o);L.splice(i,1)}}
    const D=G.decals;if(D)for(let i=D.length-1;i>=0;i--)if(G.time-D[i].t0>D[i].life)D.splice(i,1)}
  function tickE(o,dt,t){const D=o.D,s=o.s,sc=s.sc;
    if(o.st==='blood'){if(o.fly&&t<o.T)o.x+=o.vx*dt*(1-t/o.T);
      if(t>=o.T&&!o.landed){o.landed=true;const cx=o.x+Math.sin(o.ang)*D.h*.42,cy=o.y+2;
        if(o.boss){G.shake=Math.max(G.shake,.5);SFX.thump();fx({k:'ring',x:cx,y:cy,r0:10,r1:D.r*3,life:.45,col:'200,180,150',lw:5})}
        dust(cx,cy,o.boss?10:o.fly?4:2,D.r*(o.boss?1.6:1));
        if(o.live&&!D.siege){decal('blood',cx,cy,D.r*(o.boss?1.7:1.15),o.boss?7:5,.9);if(o.fly)drops(cx,cy-4,5,o.fd,60)}
        if(G.dead&&o.stamp){Gore.splat(cx,cy,D.r*1.5);const c=Gore.ctx();c.save();c.globalAlpha=.82;c.translate(o.x,o.y+2);c.rotate(o.ang);c.scale(o.face*sc,sc);c.drawImage(s.cv,s.b.x,s.b.y,s.b.w,s.b.h);c.restore();o.done=true}
        if(o.corpse)o.life=Math.min(o.life,t+.16)}}
    else if(o.st==='blast'){for(const p of o.ps)stepP(o,p,dt,o.g)}
    else if(o.st==='fire'||o.st==='zap'){const m=o.m,z=o.z,c0=z+.62*m,c1=z+1.5*m;
      if(o.fly&&o.lift>0)o.lift=Math.max(0,o.lift-dt*(60+t*240));
      if(t<z){if(vrand()<dt*28)part(o.x+vrand(-D.r,D.r),o.y-o.lift-vrand(4,D.h),vrand(-60,60),vrand(-60,20),vrand(.2,.4),vrand(1.8,3),vpick(['#ffffff','#dff6ff',`rgb(${o.col})`]),'star')}
      else if(t<c0){if(vrand()<dt*7)part(o.x+vrand(-D.r*.6,D.r*.6),o.y-o.lift-D.h*vrand(.4,.9),vrand(-8,8),vrand(-40,-20),vrand(.7,1.2),vrand(4,8),'rgba(40,34,36,.5)','smoke');if(vrand()<dt*10)part(o.x+vrand(-D.r*.6,D.r*.6),o.y-o.lift-D.h*vrand(.1,.8),vrand(-15,15),vrand(-40,-15),vrand(.5,.9),vrand(1.2,2.2),vpick(EMB),'ash')}
      else if(t<c1){const u=Math.pow((t-c0)/(c1-c0),1.25),ey=o.y-o.lift+(s.b.y+s.b.h*u)*sc;if(!o.heap){o.heap=1;decal('ash',o.x,o.y+1,D.r*(o.boss?1.3:.95),4.5,c1-c0)}
        for(let i=cnt(dt*(o.boss?120:60));i>0;i--){const ash=vrand()<.82;part(o.x+vrand(-D.r*.8,D.r*.8),ey+vrand(-3,3),vrand(-26,26)+o.face*-6,vrand(-60,-14),vrand(.7,1.5),ash?vrand(1.3,2.8):vrand(1,1.8),ash?vpick(ASH):vpick(EMB),'ash')}}}
    else if(o.st==='ice'){if(t>=.16&&!o.ps){const ps=o.ps=cut(s,o.alt,lv()?3:2,3,.42);for(const p of ps){const sp=vrand(40,120);p.x=o.x+p.rx*o.face;p.y=o.y-o.lift+p.ry;p.vx=p.fx*o.face*vrand(90,200)+vrand(-40,40);p.vy=-vrand(80,200)*(.5+.6*(1-p.fy));p.dg=vrand(-16,16);p.gy=o.y+vrand(-4,8);p.va=vrand(-18,18)}
        SFX.shatter();for(let i=0;i<10;i++)part(o.x+vrand(-D.r,D.r),o.y-o.lift-vrand(4,D.h),vrand(-130,130),vrand(-200,-50),vrand(.4,.8),vrand(2,4.5),vpick(['#dff6ff','#bfe6ff','#ffffff','#8fc6ef']),'chunk');
        for(let i=0;i<8;i++)part(o.x+vrand(-D.r,D.r),o.y-o.lift-vrand(4,D.h),vrand(-50,50),vrand(-60,-10),vrand(.4,.8),vrand(2,3.5),'#ffffff','star');decal('frost',o.x,o.y+1,D.r*1.35,3,.3)}
      if(o.ps)for(const p of o.ps)stepP(o,p,dt,900)}
    else if(o.st==='arcane'){const u=t/o.life,ey=o.y-o.lift-10*u+(s.b.y+s.b.h*(1-u))*sc;for(let i=cnt(dt*(o.boss?70:40));i>0;i--)part(o.x+vrand(-D.r,D.r),ey+vrand(-3,3),vrand(-20,20),vrand(-100,-40),vrand(.5,.9),vrand(1.6,3),vrand()<.3?'#ffffff':`rgb(${o.col})`,'star')}}
  function tickT(o,dt,t){const top=o.top,hw=o.hw;
    if(o.st==='fall'){if(t<.62){if(vrand()<dt*20)part(o.x+vrand(-hw,hw),o.y+vrand(-4,6),vrand(-40,40),vrand(-30,-8),vrand(.6,1.1),vrand(6,12),'rgba(165,145,120,.55)','smoke')}
      else if(!o.ps){const ps=o.ps=cut(o.s,o.s.cv,3,lv()?4:3,.32),th=o.L*.42,w=o.L*.42*2/.34;
        for(const p of ps){const rx=p.rx-o.px,ry=p.ry,cs=Math.cos(th),sn=Math.sin(th),qx=rx*cs-ry*sn,qy=rx*sn+ry*cs;p.x=o.x+o.px+qx;p.y=o.y+5+qy;p.vx=-w*qy*.8+vrand(-30,30);p.vy=w*qx*.8+vrand(-40,10);p.a=th;p.va=w*vrand(.4,1.4)+vrand(-3,3);p.dg=vrand(-8,22);p.gy=o.y+vrand(-6,16)}
        dust(o.x,o.y,14,hw*1.2,'rgba(160,140,115,.6)');o.thud=(o,p)=>{if(vrand()<.35)dust(p.x,p.gy,2,10,'rgba(160,140,115,.5)')}}
      if(o.ps)for(const p of o.ps)stepP(o,p,dt,o.g)}
    else if(o.st==='blast'){for(const p of o.ps)stepP(o,p,dt,o.g)}
    else if(o.st==='burn'){if(t<1.9){for(let i=cnt(dt*(t<.6?30:14));i>0;i--)part(o.x+vrand(-hw*.7,hw*.7),o.y-vrand(0,top*Math.max(.15,1-Math.max(0,t-.5)/1.3)),vrand(-14,14),vrand(-90,-40),vrand(.3,.6),vrand(4,8),vpick(EMB),'dot');
        if(vrand()<dt*10)part(o.x+vrand(-hw*.5,hw*.5),o.y-top*vrand(.3,.9),vrand(-10,10),vrand(-50,-25),vrand(1,1.8),vrand(9,16),'rgba(35,30,32,.55)','smoke')}
      if(t>.5&&t<1.8){const u=(t-.5)/1.3,ey=o.y+o.s.b.y+o.s.b.h*u*.88,n=dt*70;if(!o.heap){o.heap=1;decal('ash',o.x,o.y+2,hw*.8,6,1.3)}for(let i=cnt(n);i>0;i--)part(o.x+vrand(-hw*.6,hw*.6),ey,vrand(-30,30),vrand(-50,-10),vrand(.7,1.4),vrand(1.4,3),vrand()<.8?vpick(ASH):vpick(EMB),'ash')}
      if(t>.9&&!o.cr2){o.cr2=1}}
    else if(o.st==='ice'){if(t>=.22&&!o.ps){const ps=o.ps=cut(o.s,o.alt,3,lv()?4:3,.42);for(const p of ps){p.x=o.x+p.rx;p.y=o.y+p.ry;p.vx=(p.rx/hw)*vrand(80,180)+vrand(-30,30);p.vy=-vrand(120,280)*(.4+.8*(1-p.fy));p.va=vrand(-12,12);p.dg=vrand(-12,24);p.gy=o.y+vrand(-6,14)}
        SFX.shatter();for(let i=0;i<18;i++)part(o.x+vrand(-hw,hw),o.y-vrand(0,top),vrand(-150,150),vrand(-240,-60),vrand(.5,.9),vrand(3,6),vpick(['#dff6ff','#bfe6ff','#ffffff','#8fc6ef']),'chunk');decal('frost',o.x,o.y+2,hw*1.1,3.5,.3)}
      if(o.ps)for(const p of o.ps)stepP(o,p,dt,o.g)}}

  /* ----- drawing ----- */
  const fadeOut=(o,w)=>Math.min(1,(o.life-o.t)/(w||.5));
  function draw(c,o){const t=o.t;if(!o.s)return;
    if(o.tw)return drawT(c,o,t);
    const fo=fadeOut(o);
    if(o.st==='blood'){let ang,lift=o.lift;const u=Math.min(1,t/o.T);
      if(o.fly){ang=o.ang*Math.pow(u,1.4);lift=o.lift*(1-u*u)}else ang=t<o.T?o.ang*u*u:t<o.T+.18?o.ang*(1-.07*Math.sin(Math.PI*(t-o.T)/.18)):o.ang;
      body(c,o,o.s.cv,o.corpse&&t>=o.T?1-(t-o.T)/.16:fo,ang,lift)}
    else if(o.st==='blast'||(o.st==='ice'&&o.ps)){const a=fadeOut(o,.6);for(const p of o.ps)drawP(c,o,p,o.st==='ice'?a*(.75+.25*Math.sin(t*30+p.fx*9)):a)}
    else if(o.st==='ice'){const u=t/.16;body(c,o,o.s.cv,1-u,0,o.lift);body(c,o,o.alt,u,0,o.lift)}
    else if(o.st==='fire'||o.st==='zap'){const m=o.m,z=o.z,a0=z+.28*m,c0=z+.62*m,c1=z+1.5*m,lift=o.lift;
      if(t<z){const on=Math.floor(t*22)%2===0,dx=vrand(-1.5,1.5);body(c,o,on?o.glw:o.s.cv,1,0,lift,0,0,dx);if(on){c.save();c.globalCompositeOperation='lighter';body(c,o,o.glw,.5,0,lift,0,0,dx);c.restore()}}
      else if(t<a0){const u=(t-z)/(a0-z),src=o.st==='zap'?o.glw:o.s.cv;body(c,o,src,1-u,0,lift);body(c,o,o.alt,u,0,lift)}
      else if(t<c0)body(c,o,o.alt,1,0,lift,0,0,Math.sin(t*40)*.6)
      else if(t<c1){const u=Math.pow((t-c0)/(c1-c0),1.25);body(c,o,o.alt,1,0,lift,u,0,0,o.rs)}
      if(t<c0&&lv()>=2)glow(c,o.x,o.y-lift-o.D.h*.45,o.D.r*2.2,'255,120,40',.35*(1-Math.max(0,t-a0)/(c0-a0+.01)))}
    else if(o.st==='arcane'){const u=t/o.life,lift=o.lift+10*u;body(c,o,o.s.cv,1-u*.4,0,lift,0,u);c.save();c.globalCompositeOperation='lighter';body(c,o,o.glw,.35+.45*u,0,lift,0,u);c.restore()}}
  function drawT(c,o,t){const s=o.s,cv=s.cv,fo=fadeOut(o,.7);
    if(o.st==='fall'){if(!o.ps){const sh=t<.28?Math.sin(t*95)*1.6:0,th=t<.28?0:o.L*.42*Math.pow((t-.28)/.34,2),sink=t<.28?0:5*(t-.28)/.34;
        c.save();c.translate(o.x+o.px+sh,o.y+sink);c.rotate(th);c.translate(-o.px,0);c.drawImage(cv,s.b.x,s.b.y,s.b.w,s.b.h);
        const k=Math.min(1,t/.2);c.lineCap='round';c.lineJoin='round';for(const q of o.cr){c.beginPath();c.moveTo(q[0],q[1]);const n=2+Math.floor(k*(q.length/2-2));for(let i=1;i<n;i++)c.lineTo(q[i*2],q[i*2+1]);c.strokeStyle='rgba(25,18,22,.85)';c.lineWidth=2.6;c.stroke();c.strokeStyle='rgba(255,255,255,.25)';c.lineWidth=.9;c.stroke()}
        c.restore()}else for(const p of o.ps)drawP(c,o,p,fo)}
    else if(o.st==='blast'){for(const p of o.ps)drawP(c,o,p,fo)}
    else if(o.st==='burn'){const sk=t>.5?Math.min(1,(t-.5)/1.3):0;if(t<.5){const u=t/.5;body(c,o,cv,1-u,0,0);body(c,o,o.alt,u,0,0)}else if(sk<1)body(c,o,o.alt,1,0,-sk*6,sk*.88,0,Math.sin(t*30)*.8*(1-sk),o.rs);
      if(lv()>=2&&t<1.8)glow(c,o.x,o.y-o.top*.4,o.hw*1.8,'255,120,40',.45*(1-Math.max(0,t-1)/.8))}
    else if(o.st==='ice'){if(!o.ps){const u=Math.min(1,t/.22);body(c,o,cv,1-u,0,0,0,0,Math.sin(t*70)*u);body(c,o,o.alt,u,0,0,0,0,Math.sin(t*70)*u)}else for(const p of o.ps)drawP(c,o,p,fo*(.8+.2*Math.sin(t*25+p.fx*7)))}}
  /* blood, ash and frost on the ground: one fill per colour and fade step */
  const GB=new Map();
  function ground(c){const L=G.decals;if(!L||!L.length)return;GB.clear();const add=(col,a,x,y,rx,ry)=>{if(a<=.02)return;const k=col+'|'+Math.max(1,Math.round(a*8));let p=GB.get(k);if(!p)GB.set(k,p=[]);p.push(x,y,rx,ry)};
    for(const d of L){const age=G.time-d.t0,a=Math.min(1,(d.life-age)/1.4),g=d.grow?Math.max(0,Math.min(1,age/d.grow)):1,gg=g*(2-g),r=d.r*gg;if(a<=0)continue;
      if(d.k==='blood'){add(DEAD?'#4a060a':'#6e0b10',a*.85,d.x,d.y,r,r*.45);add(DEAD?'#7a0e12':'#9c1218',a*.7,d.x-r*.15,d.y-r*.06,r*.55,r*.2);for(let i=0;i<d.sp.length;i+=3)add('#7a0d12',a*.8*Math.min(1,g*2),d.x+d.sp[i]*gg,d.y+d.sp[i+1]*gg,d.sp[i+2],d.sp[i+2]*.6)}
      else if(d.k==='ash'){add('#2a2625',a*.85,d.x,d.y,r,r*.42);add('#4d4743',a*.8,d.x-r*.1,d.y-r*.1,r*.62,r*.24);for(let i=0;i<d.sp.length;i+=3)add('#3b3634',a*.7,d.x+d.sp[i]*gg,d.y+d.sp[i+1]*gg,d.sp[i+2],d.sp[i+2]*.6);
        if(age<2.6)for(let i=0;i<d.sp.length;i+=3){const f=.5+.5*Math.sin(G.time*9+i*1.7);add('#ff8a2e',Math.min(1,(2.6-age))*f*a,d.x+d.sp[i]*.45*gg,d.y+d.sp[i+1]*.45*gg-r*.05,1.4,1)}}
      else if(d.k==='frost'){add('rgba(215,240,255,1)',a*.42,d.x,d.y,r,r*.42);for(let i=0;i<d.sp.length;i+=3)add('#ffffff',a*.8,d.x+d.sp[i]*gg,d.y+d.sp[i+1]*gg,d.sp[i+2]*.6,d.sp[i+2]*.35)}}
    for(const [k,p] of GB){const i=k.lastIndexOf('|');c.globalAlpha=+k.slice(i+1)/8;c.fillStyle=k.slice(0,i);c.beginPath();for(let j=0;j<p.length;j+=4){c.moveTo(p[j]+p[j+2],p[j+1]);c.ellipse(p[j],p[j+1],p[j+2],p[j+3],0,0,TAU)}c.fill()}
    c.globalAlpha=1}
  return{enemy,troop,tower,tick,draw,ground,from(x,y){bx=x;by=y;bt=G.time}}
})();
