/* ================= gameplay: boss blows on soldiers, build time, hero pathing =================
   Loaded after 0490l and before the beats (0500): buildTower is wrapped here, inside the beats' order wrapper, so a build is still one order and the
   building time runs inside the simulation, the same on every device. Nothing here draws rand(): looks use vrand(). */

/* ---------- a boss's blow on a soldier ----------
   A boss's blow on a soldier (or a summon) is 2.5 times as heavy, on a hero 1.6 times, and it cleaves: every other soldier or hero within 56 of the one
   struck takes half, so a few knights cannot hold a boss for good. Towers, javelins and the bosses' own stomps and charges are not affected. */
const BOSS_BITE={troop:2.5,hero:1.6,cleave:.5,r:56};
{let inCleave=false;const h0=hurtTower;hurtTower=function(t,amt,src,kind){
  if(inCleave||!src||!src.def||!src.def.boss||!t||!t.hero||kind||t.dead)return h0.apply(this,arguments);
  const r0=h0.call(this,t,amt*(t.troop?BOSS_BITE.troop:BOSS_BITE.hero),src,kind);
  inCleave=true;try{const R2=BOSS_BITE.r*BOSS_BITE.r;for(const o of soldiers()){if(o===t||o.dead||o.aloft||d2(o.x,o.y,t.x,t.y)>R2)continue;h0(o,amt*BOSS_BITE.cleave*(o.troop?BOSS_BITE.troop:BOSS_BITE.hero),src,kind)}}finally{inCleave=false}
  fx({k:'ring',x:t.x,y:t.y,r0:8,r1:BOSS_BITE.r+8,life:.32,col:'255,190,120',lw:5});return r0}}

/* ---------- a new tower takes a little building ----------
   A paid build stands in scaffolding while the masons raise it, bottom first: 1.4 s plus 0.6 s for every 100 gold of its price, twice that in a storm.
   Until it is done it neither shoots nor can be hurt or chosen (t.buildT stays 0 under t.mk); the yard's men come out after it. Free builds (the
   sandbox's Max, the spells' levy and stakes, the ruins' masons, a stage's starting allies, tests) stand at once. The sandbox's Tools can turn it off. */
const RAISE={base:1.4,per:.6};
const raiseT=t=>(RAISE.base+RAISE.per*t.def.cost[0]/100)*(G.mod&&G.mod.fix||1);
{const b0=buildTower;buildTower=function(plot,type,free){const t=b0.apply(this,arguments);
  if(t&&typeof t==='object'&&!free&&G.mode==='play'&&!G.demo&&G.sbRaise!==false&&!t.def.temp&&t.def.cost){const T=raiseT(t);t.mk={t:0,T,ham:.12};t.buildT=0;
    if(t.q&&t.q.troops)for(const u of t.q.troops)u.downT+=T}
  return t}}
{const u0=updTower;updTower=function(t,dt){const M=t.mk;if(!M)return u0(t,dt);M.t+=dt;M.ham-=dt;
  if(M.ham<=0){M.ham=.34;masonSnd('tap',t.x);const h=t.def.top[0]*Math.min(1,M.t/M.T),x=t.x+vrand(-22,22),y=t.y-vrand(6,Math.max(12,h));
    for(let i=0;i<3;i++)part(x,y,vrand(-50,50),vrand(-70,-20),.3,3,'#ffe08a','star');if(vrand()<.5)part(x,y,vrand(-20,20),vrand(-30,-10),vrand(.6,1),vrand(6,10),'rgba(215,200,170,.6)','smoke')}
  if(M.t>=M.T){t.mk=null;t.buildT=1;t.pop=1;fx({k:'ring',x:t.x,y:t.y,r0:14,r1:52,life:.35,col:'255,240,200',lw:3});masonSnd('done',t.x);
    for(let i=0;i<10;i++)part(t.x+vrand(-26,26),t.y+vrand(-4,6),vrand(-50,50),vrand(-40,-8),vrand(.4,.8),vrand(6,10),'rgba(215,200,170,.75)','smoke')}}}
{const r0=renderTower;renderTower=function(c,t){if(!t.mk)return r0(c,t);raiseDraw(c,t)}}
/* the site: dug earth, the tower whole below the line the masons have reached (a lighter course of fresh stone along it), the scaffolding and its ring */
function raiseDraw(c,t){const M=t.mk,u=clamp(M.t/M.T,0,1),top=t.def.top[0]*(t.lms||1),hw=clamp(top*.36,26,54),lift=top*(.08+.92*u);c.save();c.translate(t.x,t.y);
  ell(c,0,3,hw+10,(hw+10)*.36);c.fillStyle=DEAD?'rgba(40,30,36,.45)':'rgba(110,84,52,.45)';c.fill();
  const bt=t.buildT,pp=t.pop;t.buildT=1;t.pop=0;c.save();c.beginPath();c.rect(-220,-lift,440,lift+60);c.clip();try{towerBody(c,t)}catch(er){}finally{t.buildT=bt;t.pop=pp}c.restore();
  c.save();c.globalCompositeOperation='lighter';c.fillStyle=`rgba(255,236,190,${.22+.1*Math.sin(G.time*9)})`;c.fillRect(-hw-4,-lift-2,hw*2+8,5);c.restore();
  if(typeof ruScaffold==='function')ruScaffold(c,{fix:{t:M.t,T:M.T}},G.time+t.x*.01,[hw,top]);
  c.restore()}
{const w0=worksSandbox;worksSandbox=function(add,again){w0(add,again);add('Building time: '+(G.sbRaise===false?'off':'on'),()=>{SFX.click();G.sbRaise=G.sbRaise===false;again()})}}

/* ---------- a hero on foot walks round what stands in her way ----------
   She walks straight across open ground and round water, the set pieces, hills, walls and the works (decorBlock), big standing scenery (decor HNAV.big
   wide and more) and every house. The roads are always open (bridges, gates, the causeway).
   The field is a grid of HNAV.C, made once a stage from the stage alone (so every device has the same one); the way is A* over it, pulled tight wherever
   the straight line stays on open ground. A spot she cannot get to, or only by a walk more than HNAV.far times the straight line (and HNAV.add more),
   is refused ("Cannot get there") and she stays where she is. A hero that would start cut off is put on the main road.
   The rest of the game still reads h.tx / h.ty as where she is going; the way there is h.rt (plain numbers, so the muster roll keeps it); it is made
   again when she is sent elsewhere or is somewhere else than where her last step left her (a dash, a blink, a throw, coming back after a fall). */
const HNAV={L:null,fw:0,fh:0,nd:0,C:20,w:0,h:0,b:null,big:66,road:26,far:3,add:400};
function hnGrid(L){L=L||G.L;const nd=(L.decor||[]).length;if(HNAV.L===L&&HNAV.fw===FW&&HNAV.fh===FH&&HNAV.nd===nd&&HNAV.b)return HNAV;
  const C=HNAV.C,w=Math.ceil(FW/C),h=Math.ceil(FH/C),b=new Uint8Array(w*h),big=(L.decor||[]).filter(hnSolid);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=(i+.5)*C,y=(j+.5)*C;let k=x<24||x>FW-24||y<64||y>FH-34||inWater(L,x,y,6)||decorBlock(L,x,y,0);
    if(!k)for(const q of big){const dx=(x-q.x)/(q.sep*.5),dy=(y-q.y+q.sep*.1)/(q.sep*.32);if(dx*dx+dy*dy<1){k=true;break}}b[j*w+i]=k?1:0}
  const R2=HNAV.road*HNAV.road;for(const p of L.P||[])for(let n=0;n<p.pts.length;n+=2){const q=p.pts[n],gi=(q[0]/C)|0,gj=(q[1]/C)|0;
    for(let oj=-2;oj<=2;oj++)for(let oi=-2;oi<=2;oi++){const i=gi+oi,j=gj+oj;if(i<0||j<0||i>=w||j>=h)continue;if(d2((i+.5)*C,(j+.5)*C,q[0],q[1])<R2)b[j*w+i]=0}}
  Object.assign(HNAV,{L,fw:FW,fh:FH,nd,w,h,b});return HNAV}
const hnSolid=q=>q.sep>=HNAV.big||(typeof SIDE_DEC!=='undefined'&&[SIDE_DEC.house1,SIDE_DEC.house2,SIDE_DEC.house3,SIDE_DEC.hut].includes(q.fn));
const hnCell=(N,x,y)=>clamp((y/N.C)|0,0,N.h-1)*N.w+clamp((x/N.C)|0,0,N.w-1);
const hnFree=(x,y,L)=>{const N=hnGrid(L);return !N.b[hnCell(N,x,y)]};
/* does the straight line from a to b stay on open ground? */
function hnClear(ax,ay,bx,by,L){const N=hnGrid(L),l=Math.hypot(bx-ax,by-ay),k=Math.max(1,Math.ceil(l/6));for(let i=1;i<k;i++){const u=i/k;if(N.b[hnCell(N,ax+(bx-ax)*u,ay+(by-ay)*u)])return false}return true}
/* the way from (x0,y0) to (x1,y1): [] straight, the points to walk through (the last being (x1,y1)), or null: she cannot get there */
function hnRoute(x0,y0,x1,y1,L){const N=hnGrid(L),C=N.C,w=N.w,hh=N.h,B=N.b,g=hnCell(N,x1,y1);if(B[g])return null;
  let s=hnCell(N,x0,y0);if(!B[s]&&hnClear(x0,y0,x1,y1,L))return[];
  /* she stands on closed ground (a blink, a throw, a start beside the road): from the nearest open cell */
  if(B[s]){const si=s%w,sj=(s/w)|0;let best=-1,bd=1e9;for(let r=1;r<=6&&best<0;r++)for(let oj=-r;oj<=r;oj++)for(let oi=-r;oi<=r;oi++){const i=si+oi,j=sj+oj;if(i<0||j<0||i>=w||j>=hh||B[j*w+i])continue;const d=oi*oi+oj*oj;if(d<bd){bd=d;best=j*w+i}}if(best<0)return null;s=best}
  const n=w*hh,G2=new Float32Array(n).fill(Infinity),from=new Int32Array(n).fill(-1),done=new Uint8Array(n),H=[],gi=g%w,gj=(g/w)|0;
  const est=k=>{const dx=Math.abs(k%w-gi),dy=Math.abs(((k/w)|0)-gj);return Math.max(dx,dy)+.4142*Math.min(dx,dy)};
  const push=(f,k)=>{H.push([f,k]);let a=H.length-1;while(a>0){const p=(a-1)>>1;if(H[p][0]<=H[a][0])break;[H[p],H[a]]=[H[a],H[p]];a=p}};
  const pop=()=>{const top=H[0],last=H.pop();if(H.length){H[0]=last;let a=0;for(;;){const l=2*a+1,r=l+1;let m=a;if(l<H.length&&H[l][0]<H[m][0])m=l;if(r<H.length&&H[r][0]<H[m][0])m=r;if(m===a)break;[H[m],H[a]]=[H[a],H[m]];a=m}}return top};
  G2[s]=0;push(est(s),s);let found=s===g;
  while(H.length&&!found){const k=pop()[1];if(done[k])continue;done[k]=1;if(k===g){found=true;break}const ki=k%w,kj=(k/w)|0;
    for(let oj=-1;oj<=1;oj++)for(let oi=-1;oi<=1;oi++){if(!oi&&!oj)continue;const i=ki+oi,j=kj+oj;if(i<0||j<0||i>=w||j>=hh)continue;const m=j*w+i;if(B[m]||done[m])continue;
      if(oi&&oj&&(B[kj*w+i]||B[j*w+ki]))continue;   /* no cutting a corner */
      const nd=G2[k]+(oi&&oj?1.4142:1);if(nd<G2[m]){G2[m]=nd;from[m]=k;push(nd+est(m),m)}}}
  if(!found)return null;
  const way=[];for(let k=g;k!==s&&k>=0;k=from[k])way.push([(k%w+.5)*C,(((k/w)|0)+.5)*C]);way.reverse();way.push([x1,y1]);
  /* pulled tight: from where she is, the farthest point ahead she can reach in a straight line on open ground (looking 40 ahead) */
  const out=[];let cx=x0,cy=y0,i=0;if(!hnFree(cx,cy,L)){const c0=s;cx=(c0%w+.5)*C;cy=(((c0/w)|0)+.5)*C;out.push([cx,cy])}
  while(i<way.length){let j=i;for(let k=Math.min(way.length-1,i+40);k>i;k--)if(hnClear(cx,cy,way[k][0],way[k][1],L)){j=k;break}out.push([way[j][0],way[j][1]]);cx=way[j][0];cy=way[j][1];i=j+1}
  let len=0,px=x0,py=y0;for(const p of out){len+=Math.hypot(p[0]-px,p[1]-py);px=p[0];py=p[1]}
  if(len>HNAV.far*Math.hypot(x1-x0,y1-y0)+HNAV.add)return null;
  return out}
/* sent where she cannot get to: refused, and she stays (the check runs inside the order, so every phone decides alike) */
{const m0=heroMove;heroMove=function(x,y,quiet){const h=G.hero;
  if(h&&!h.dead&&!h.def.fly&&G.L&&G.L.P&&G.L.P.length){const r=quiet?{x,y}:roadPoint(x,y,90);
    if(r&&!hnRoute(h.x,h.y,clamp(r.x,30,FW-30),clamp(r.y,70,FH-40))){if(!quiet){SFX.deny();fx({k:'ring',x:r.x,y:r.y,r0:6,r1:24,life:.35,col:'255,120,110',lw:3});text('Cannot get there',r.x,r.y-14,'#ff9b8c',16)}return false}}
  return m0.apply(this,arguments)}}
/* a hero who would start cut off from the main road (closed ground, or an island of it) starts on it */
{const m0=makeHero;makeHero=function(L,kind){const h=m0.apply(this,arguments);try{if(h&&!h.def.fly&&L&&L.P&&L.P.length){const p=L.P[0],o=pathAt(p,p.len*(L.forkD?.2:.64),{});
    if(!hnFree(h.x,h.y,L)||!hnRoute(h.x,h.y,o.x,o.y,L)){h.x=h.tx=o.x;h.y=h.ty=o.y;h.plot.anchors=anchorsFor(L,h.x,h.y)}}}catch(er){console.error(er)}return h}}
{const s0=hkStep;hkStep=function(h,dt){if(h.def.fly||!G.L||!G.L.P||!G.L.P.length)return s0(h,dt);
  let R=h.rt;
  /* chasing an enemy moves the goal a little every frame: keep the way and move its end, while the last stretch stays open */
  if(R&&R.pts.length&&Math.abs(R.lx-h.x)<=40&&Math.abs(R.ly-h.y)<=40&&(Math.abs(R.gx-h.tx)>3||Math.abs(R.gy-h.ty)>3)&&d2(R.gx,R.gy,h.tx,h.ty)<60*60){const n=R.pts.length,p=n>1?R.pts[n-2]:[h.x,h.y];
    if(hnClear(p[0],p[1],h.tx,h.ty)){R.pts[n-1]=[h.tx,h.ty];R.gx=h.tx;R.gy=h.ty}}
  if(!R||Math.abs(R.gx-h.tx)>3||Math.abs(R.gy-h.ty)>3||Math.abs(R.lx-h.x)>40||Math.abs(R.ly-h.y)>40){const pts=hnRoute(h.x,h.y,h.tx,h.ty);
    if(!pts){h.moving=false;h.tx=h.x;h.ty=h.y;h.focus=null;h.rt=null;h.plot.anchors=anchorsFor(G.L,h.x,h.y);return}
    R=h.rt={gx:h.tx,gy:h.ty,pts,lx:h.x,ly:h.y}}
  if(!R.pts.length)return s0(h,dt);
  const D=h.def,w=R.pts[0],dx=w[0]-h.x,dy=w[1]-h.y,l=Math.hypot(dx,dy);let rem=l;for(let i=1;i<R.pts.length;i++)rem+=Math.hypot(R.pts[i][0]-R.pts[i-1][0],R.pts[i][1]-R.pts[i-1][1]);
  const gal=rem>240&&(FW>W||FH>H),s=D.speed*dt*(gal?2:1);
  if(gal&&vrand()<dt*24)part(h.x+vrand(-10,10),h.y,vrand(-30,30),vrand(-30,-8),vrand(.3,.6),vrand(5,9),DEAD?'rgba(80,40,40,.5)':'rgba(210,190,150,.6)','smoke');
  h.walk+=s*.2;if(Math.abs(dx)>2)h.face=dx>0?1:-1;
  if(l<=s){h.x=w[0];h.y=w[1];R.pts.shift();if(!R.pts.length){h.x=h.tx;h.y=h.ty;h.moving=false;h.plot.anchors=anchorsFor(G.L,h.x,h.y)}}else{h.x+=dx/l*s;h.y+=dy/l*s}R.lx=h.x;R.ly=h.y}}

Lang.add(String.raw`
Cannot get there
去不了那里

Building time: on
建造耗时：开

Building time: off
建造耗时：关
`);
