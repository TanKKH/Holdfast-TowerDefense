/* ================= the side stories: each stage's own idea =================
   Data in 0490c-sidemaps.js, the enemies in 0490a-sidefoes.js, the pictures in 0490g-sideart.js. Like the battlefield kit (0489b-kit.js) this hooks the
   core parts by wrapping their functions and the kit's own hooks, and keeps its battle state in KIT.
     The Broken Stair   L.chain: three broken roads; a walker at a broken end steps through its rune gate onto the next piece. Stones fall; pale things
                        climb out.
     The Lamp Halls     L.dark: a tower sees only what stands in light (a lit lamp, a tower's own small light, the hero, fire). Tap a cold lamp to light it;
                        Lamp-eaters drink them dark, a draft blows one out.
     The Door           L.allies: three towers of Gorrath's kin stand with you (cannot be sold); the door shudders; the Knocker.
     Saltmarsh          L.tide: every other wave the sea drowns the causeway: everything takes the dune road, whoever is caught wades. A surge now and then.
     Wreckers' Cove     L.landings: black ships put in at two of four landings each wave (the data picks them; 0490h-ships.js); a storm surge hits towers by the sea.
     The Lighthouse     the Lighthouse (a road tower on its rock: a beam that stuns and shows through fog), fog banks, squalls, the Sea Serpent on its sea road.
     The Outer Wards    L.routes: four ways; each walker picks the way with least of your fire at the city gate. The city's archers loose a volley now and then.
     The Burning Market L.routes + L.fire: a street catches fire; walkers there burn, towers beside it catch, the horde goes round; a Moonwell puts it out.
     The King's Keep    L.citygate: the outer gate holds everything on foot until it is broken (rams three times as hard); siege towers send raiders over the
                        wall; boulders from beyond the walls. */

/* ---------- the three lands (0490g-sideart.js may replace these) ---------- */
if(!THEMES.deep)THEMES.deep={g0:'#4a4658',g1:'#363244',blot:['#585266','#2c2838','#443e52','#625a72'],edge:'#1f1a28',road:'#8f879c',roadHi:'#aaa2b6',rim:'#443e52',bank:'#241e2c',w0:'#2e6a72',w1:'#4f9aa0',plot:'#6e6680',cloud:0};
if(!THEMES.coast)THEMES.coast={g0:'#ecd9a6',g1:'#d9bf84',blot:['#f4e4b8','#c9ad72','#e2cc94','#f8ecc8'],edge:'#a5844e',road:'#f2e6c8',roadHi:'#fbf4e2',rim:'#e2cc94',bank:'#b99a62',w0:'#2a8fb0',w1:'#6cc8dc',plot:'#c4a46a',cloud:.06};
if(!THEMES.city)THEMES.city={g0:'#b3a78f',g1:'#978b74',blot:['#c2b69e','#8a7f68','#a89c84','#cfc4ae'],edge:'#5e5444',road:'#cfc6b4',roadHi:'#e2dccd',rim:'#a89c84',bank:'#6e6450',w0:'#3d7fa0',w1:'#6fb0cc',plot:'#9c8f76',cloud:.07};
for(const k of['deep','coast','city'])if(!DTHEMES[k])DTHEMES[k]=THEMES[k];
if(!DECOR_SETS.deep)DECOR_SETS.deep=[[DEC.basalt,3,48,0,34],[DEC.obsid,2,48,0,32],[DEC.crag,1.5,92,0,80],[DEC.rock,2,44,0,26]];
if(!DECOR_SETS.coast)DECOR_SETS.coast=[[DEC.palm,2,56,.02,40],[DEC.reed,3,42,.03,20],[DEC.rock,2,44,0,26],[DEC.bush,1.5,44,.01,22]];
if(!DECOR_SETS.city)DECOR_SETS.city=[[DEC.bush,3,44,.01,22],[DEC.oak,2,60,.022,30],[DEC.rock,1,44,0,26]];
Object.assign(RULES.storm.names,{deep:'Cold draft',coast:'Sea storm',city:'Rain'});
/* their colour grading and drifting motes are in 0496-gfx.js (LOOK, STORM, battleAmb live inside GFX) */
/* the weather of a land that has none of its own: the deep has the fen's motes (a cold draft: the ash's dust), the coast the dunes' wind (a sea storm: rain),
   the city the vale's (rain) */
const WX_AS={deep:{day:'fen',storm:'ash'},coast:{day:'dunes',storm:'vale'},city:{day:'vale',storm:'vale'}};
{const w0=World.weather;World.weather=function(c,t){const L=this.L,m=L&&WX_AS[L.theme];if(!m)return w0.call(this,c,t);const th=L.theme;L.theme=m[this.rule==='storm'?'storm':'day'];try{w0.call(this,c,t)}finally{L.theme=th}}}

/* ---------- the stage's parts, worked out once with it (from kitPrep) ---------- */
const LAMP_R=240,LAMP_COST=20;
function sidePrep(L){const o={},P=L.P;
  if(L.seaPath!=null){P[L.seaPath].noRand=P[L.seaPath].nodraw=P[L.seaPath].noExit=true}
  for(const c of L.chain||[]){P[c[1]].noRand=true;P[c[0]].noExit=true}
  L.runes=(L.chain||[]).map(c=>{const a=P[c[0]],b=P[c[1]];pathAt(a,a.len-LEAK+12,o);const A={x:o.x,y:o.y,tx:o.tx,ty:o.ty};pathAt(b,14,o);return{a:A,b:{x:o.x,y:o.y,tx:o.tx,ty:o.ty},from:c[0],to:c[1]}});
  sideLamps(L);
  if(L.tide){const p=P[L.tide.path];L.tide.d0=p.len*L.tide.f0;L.tide.d1=p.len*L.tide.f1}
  /* the ways through the city: the roads that start together are one choice, made where the first of them parts */
  if(L.routes){for(const p of P){p.rgroup=null;p.rfork=0}for(let i=0;i<P.length;i++){if(P[i].rgroup||P[i].noRand)continue;const g=[i];for(let j=i+1;j<P.length;j++)if(d2(P[i].pts[0][0],P[i].pts[0][1],P[j].pts[0][0],P[j].pts[0][1])<25*25)g.push(j);
      if(g.length<2)continue;let f=1e9;for(const a of g)for(const b of g){if(a>=b)continue;const A=P[a].pts,B=P[b].pts;let k=0;while(k<A.length&&k<B.length&&d2(A[k][0],A[k][1],B[k][0],B[k][1])<36)k++;f=Math.min(f,k*STEP)}
      for(const a of g){P[a].rgroup=g;P[a].rfork=f}}
    /* the stretch of each way that is its own (the market's fires burn there) */
    for(let i=0;i<P.length;i++){const p=P[i];if(!p.rgroup)continue;const a=p.pts;let best=null,cur=null;
      for(let k=0;k<a.length;k+=3){const own=P.every((q,j)=>j===i||q.noRand||q.pts.every((r,m)=>m%3||d2(r[0],r[1],a[k][0],a[k][1])>56*56));if(own){if(!cur)cur={k0:k,k1:k};cur.k1=k;if(!best||cur.k1-cur.k0>best.k1-best.k0)best=cur}else cur=null}
      if(best){let d0=best.k0*STEP+30,d1=best.k1*STEP-30;const m=(d0+d1)/2;if(d1-d0>540){d0=m-270;d1=m+270}p.own={d0,d1}}}}
  if(L.citygate){const g=L.citygate;for(const p of P){let bi=-1,bd=50*50;p.pts.forEach((q,k)=>{const d=d2(q[0],q[1],g.x,g.y);if(d<bd){bd=d;bi=k}});p.gateD=bi<0?null:bi*STEP}}
  /* the exit posts were set out before this (prepLevel0): set them again, now that the broken ends and the sea are known not to lead out */
  L._ox=null;edgeMarks(L)}
function sideLamps(L){if(!L.lamps||L.lampPos)return;const o={};L.lampPos=L.lamps.map(q=>{const p=L.P[q[0]];pathAt(p,p.len*q[1],o);let x=0,y=0;
    for(const off of[70,100,130]){x=o.x-o.ty*q[2]*off;y=o.y+o.tx*q[2]*off;if(!(L.plots||[]).some(r=>d2(r[0],r[1],x,y)<60*60))break}return{x,y}})}
{const k0=kitPrep;kitPrep=function(L){k0(L);if(L.side)sidePrep(L)}}
/* where no scenery may stand: the chasm, the sea, the door, the wall and its gate, the market square, the lamps, the rune gates, the lighthouse's rock */
function sideBlock(L,x,y){
  const ch=L.chasm;if(ch&&Math.hypot((x-ch.x)/(ch.rx+30),(y-ch.y)/(ch.ry+24))<1)return true;
  const s=L.sea;if(s&&(s.y?y>s.y-50:x>560&&y>1040-.25*(x-600)))return true;
  if(L.door&&Math.abs(x-L.door.x)<200&&y<L.door.y+60)return true;
  if(L.wall&&Math.abs(y-L.wall.y)<80)return true;
  if(L.fire&&Math.hypot((x-1040)/200,(y-590)/90)<1)return true;
  if(L.lamps){sideLamps(L);if(L.lampPos.some(q=>d2(q.x,q.y,x,y)<56*56))return true}
  if(L.chain){const P=L.P;for(const c of L.chain){for(const [p,d] of[[P[c[0]],P[c[0]].len],[P[c[1]],0]]){const q=p.pts[d?p.pts.length-1:0];if(d2(q[0],q[1],x,y)<120*120)return true}}}
  if(L.special&&L.special[2]==='lighthouse'&&d2(L.special[0],L.special[1],x,y)<110*110)return true;
  return false}
{const b0=decorBlock;decorBlock=(L,x,y,hw)=>b0(L,x,y,hw)||(L.side&&sideBlock(L,x,y))}

/* ---------- the battle's own state ---------- */
function sideReset(){const L=G.L;KIT.lamps=null;KIT.door=null;KIT.tideOn=false;KIT.tideK=0;KIT.ships=[];KIT.fires=[];KIT.fireWarn=null;KIT.cgate=null;KIT.rfx=[];KIT.rocks=[];KIT.later=[];KIT.runeFx=[];KIT.climb=null;KIT.surge=null;KIT.squall=0;KIT.volley=null;KIT.rth=null;KIT.lights=[];
  if(!L||!L.side)return;
  if(L.lampPos)KIT.lamps=L.lampPos.map((q,i)=>({x:q.x,y:q.y,lit:G.sandbox||G.demo||i<(L.litAtStart||0),fuel:1,eater:null,warnT:0,flash:0}));
  if(L.door)KIT.door={x:L.door.x,y:L.door.y,open:.22,want:.22,shake:0};
  if(L.citygate){const hp=8000*(G.diff?G.diff.hp:1)*(G.mod?G.mod.hp:1);KIT.cgate={x:L.citygate.x,y:L.citygate.y,hp,maxHp:hp,dead:false,held:0,now:0,hitT:0,fallT:0}}
  /* Gorrath's kin: three towers that stand with you from the start */
  if(L.allies&&!G.demo)for(const a of L.allies){const p=G.plots.find(q=>d2(q.x,q.y,a[0],a[1])<24*24);if(!p||p.tower)continue;const t=buildTower(p,a[2],true);t.buildT=1;for(let l=1;l<a[3];l++)upgradeTower(t,true);t.pop=0;t.ally=true;t.spent=0}}
{const s0=setupLevel;setupLevel=function(i,demo,ti,sandbox,vis){s0(i,demo,ti,sandbox,vis);sideReset()}}
{const s0=sellTower;sellTower=function(t){if(t&&t.ally){SFX.deny();text("Gorrath's kin hold their ground",t.x,t.y-t.def.top[t.lvl-1]-10,'#9be85a',15);return}return s0(t)}}

/* ---------- a road at random is a whole road: not the goat track, the lava's way, a broken stair's later piece, the sea ---------- */
const roadOk=(L,i)=>{const p=L.P[i];return!!p&&!p.thin&&!p.lava&&!p.noRand};
const randRoad=()=>{const L=G.L,ok=L.P.map((p,i)=>i).filter(i=>roadOk(L,i)&&!KIT.closed[i]);return ok.length?ok[(rand()*ok.length)|0]:0};
{const s0=spawn;spawn=function(type,pi,bi){const L=G.L;if(L&&L.side&&bi==null){if(pi<0||!roadOk(L,pi)&&type!=='serpent')pi=randRoad();if(L.tide&&KIT.tideOn&&pi===L.tide.path)pi=1-pi}
  const e=s0(type,pi,bi);if(type==='knocker'&&KIT.door){KIT.door.want=1;G.shake=Math.max(G.shake,.6);SFX.crumble()}return e}}

/* ---------- the broken stair: the rune gates ---------- */
const chainNext=(L,p)=>{const i=L.P.indexOf(p);for(const c of L.chain||[])if(c[0]===i)return c[1];return null};
{const l0=leak;leak=function(e){const L=G.L;if(L&&L.chain&&!e.dead){const j=chainNext(L,e.path);if(j!=null){chainPort(e,j);return}}l0(e)}}
function chainPort(e,j){const L=G.L,r=L.runes.find(q=>q.to===j);holdFree(e);e.thru=false;e.path=L.P[j];e.d=8+rand(0,12);e.ex=e.ey=0;e.stunT=Math.max(e.stunT,.3);e.ported=true;place(e);
  if(r){for(const q of[r.a,r.b]){fx({k:'ring',x:q.x,y:q.y,r0:8,r1:70,life:.45,col:'170,120,255',lw:4});for(let i=0;i<6;i++)part(q.x+rand(-24,24),q.y-rand(0,30),rand(-30,30),rand(-80,-30),rand(.4,.8),rand(2.5,4),'#d9c8ff','star')}
    const f=KIT.runeFx.find(q=>q.r===r);if(f)f.life=1;else KIT.runeFx.push({r,life:1})}
  if(!KIT.chimeT||G.time-KIT.chimeT>.6){KIT.chimeT=G.time;SFX.chime(2)}
  kitTell('chain',enemyPortrait(e.type,56),'The rune gates','The stair is broken. Whatever reaches a broken end steps through its rune gate and comes out on the next piece, across the dark. Only the last piece leads out.')}

/* ---------- the lamp halls: light ---------- */
function sideLights(){const o=KIT.lights;o.length=0;for(const l of KIT.lamps||[])if(l.lit)o.push([l.x,l.y-30,(LAMP_R*(.7+.3*l.fuel))**2]);
  for(const t of G.towers)if(!t.dead)o.push([t.x,t.y-10,(t.burnT>0?150:88)**2]);const h=G.hero;if(h&&!h.dead)o.push([h.x,h.y-10,105*105]);for(const u of G.troops)if(!u.dead)o.push([u.x,u.y,50*50]);
  for(const f of G.fx)if(f.k==='fire')o.push([f.x,f.y,(f.r+50)**2]);for(const f of KIT.fires)for(const q of f.pts)o.push([q.x,q.y,110*110])}
const lightAt=(x,y)=>{for(const q of KIT.lights)if(d2(q[0],q[1],x,y)<q[2])return true;return false};
function lampTap(l){if(l.lit){SFX.click();text('Already lit',l.x,l.y-88,'#ffe08a',15);return}if(G.gold<LAMP_COST){SFX.deny();text(LAMP_COST+' gold to light',l.x,l.y-88,'#ff9b8c',15);return}
  G.gold-=LAMP_COST;UI.bump('pGold');l.lit=true;l.fuel=1;l.flash=1;SFX.coin();SFX.chime(1);text('Lit',l.x,l.y-88,'#ffe08a',17);for(let i=0;i<12;i++)part(l.x+rand(-10,10),l.y-60,rand(-50,50),rand(-110,-40),rand(.4,.8),rand(2.5,4),pick(['#ffe08a','#ffb347']),'dot')}
{const k0=kitTap;kitTap=function(x,y){if(k0(x,y))return true;if(!KIT.lamps||G.mode!=='play'||G.cast||G.heroSel)return false;const p=camW(x,y);for(const l of KIT.lamps)if(d2(p.x,p.y,l.x,l.y-34)<48*48){lampTap(l);return true}return false}}
/* the dark itself: the night's light canvas, darker, its pools the lamps */
{const s0=World.sky;World.sky=function(c,t){const L=this.L;if(!L||!L.dark||DEAD)return s0.call(this,c,t);if(this.rule==='storm')s0.call(this,c,t);darkSky.call(this,c,t)}}
function darkSky(c,t){let lc=this.dlc;const nw=Math.ceil(VB.w/2),nh=Math.ceil(VB.h/2);if(!lc||lc.width<nw||lc.height<nh){lc=this.dlc=document.createElement('canvas');lc.width=Math.ceil(nw/64)*64;lc.height=Math.ceil(nh/64)*64}
  const x=lc.getContext('2d');x.setTransform(.5,0,0,.5,-VB.x*.5,-VB.y*.5);x.globalCompositeOperation='source-over';x.clearRect(VB.x,VB.y,VB.w,VB.h);x.fillStyle=this.rule==='night'?'rgba(3,2,10,.9)':'rgba(5,3,14,.84)';x.fillRect(VB.x,VB.y,VB.w,VB.h);x.globalCompositeOperation='destination-out';
  const Li=(px,py,rad,a)=>{const g=x.createRadialGradient(px,py,rad*.15,px,py,rad);g.addColorStop(0,`rgba(0,0,0,${a})`);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.beginPath();x.arc(px,py,rad,0,TAU);x.fill()};
  for(const l of KIT.lamps||[]){if(l.lit){const fl=1+.04*Math.sin(t*9+l.x)+.03*Math.sin(t*23+l.y);Li(l.x,l.y-30,LAMP_R*(.7+.3*l.fuel)*fl*(l.warnT>0?.85+.15*Math.sin(t*40):1),.97)}else Li(l.x,l.y-30,40,.35)}
  for(const tw of G.towers)if(!tw.dead)Li(tw.x,tw.y-26,tw.burnT>0?160:96,.85);if(!G.demo)for(const p of G.plots)if(!p.tower)Li(p.x,p.y,40,.3);
  const hh=G.hero;if(hh&&!hh.dead)Li(hh.x,hh.y-20,110,.85);for(const u of G.troops)if(!u.dead)Li(u.x,u.y-14,52,.6);
  for(const p of G.projs){if(p.t<0)continue;if(p.k==='bolt'||p.k==='bomb')Li(p.x,p.y,60,.8);else if(p.k==='meteor'||p.k==='star')Li(p.x,p.y,160,.9);else if(p.k==='jav'&&p.torch)Li(p.x,p.y,70,.8)}
  for(const f of G.fx){if(f.k==='fire')Li(f.x,f.y,f.r+60,.8);else if(f.k==='flash')Li(f.x,f.y,f.r*3.2,.9*f.life/f.max);else if(f.k==='starfield'||f.k==='starglow')Li(f.x,f.y,f.r+50,.8*Math.min(1,f.life))}
  for(const r of this.L.runes||[])for(const q of[r.a,r.b])Li(q.x,q.y,90,.6);
  for(const q of KIT.xlights||[])Li(q[0],q[1],q[2],q[3]);   /* the clan brazier's fire and its flare (0490k-works.js) */
  if(G.cast||G.hover)Li(G.ptr.x,G.ptr.y,120,.5);
  c.drawImage(lc,0,0,nw,nh,VB.x,VB.y,nw*2,nh*2)}

/* ---------- Saltmarsh: the tide ---------- */
const tideWave=i=>i>=1&&i%2===1;
function seaLine(L,x){const s=L.sea;if(!s)return 1e9;return s.y?s.y:x>560?1080-.25*(x-600):1e9}

/* ---------- the city: the ways, the fires, the gate ---------- */
function routeThreat(){if(KIT.rth&&G.time-KIT.rthT<1)return KIT.rth;const L=G.L,o=new Map();
  for(let i=0;i<L.P.length;i++){const p=L.P[i];if(!p.rgroup)continue;const a=p.pts,i0=Math.ceil(p.rfork/STEP);let n=0,w=0,iron=0;const cov=new Map();
    for(let k=i0;k<a.length;k+=6){n++;for(const t of G.towers){if(t.dead||t.buildT<1||t.type==='gate'||t.type==='farm')continue;const r=reach(t)||80;if(d2(t.x,t.y,a[k][0],a[k][1])<r*r)cov.set(t,(cov.get(t)||0)+1)}}
    for(const [t,c] of cov){w+=(t.spent||80)*c/Math.max(1,n);if(t.type==='bastion')iron++}if(KIT.fires.some(f=>f.pi===i))w+=1e7;o.set(i,{w,iron,len:p.len})}
  KIT.rthT=G.time;return KIT.rth=o}
function chooseRoute(e){const L=G.L,g=e.path.rgroup,T=routeThreat(),ok=g.filter(i=>!KIT.fires.some(f=>f.pi===i)),C=ok.length?ok:g;let p;
  if(e.def.boss)p=C.reduce((a,b)=>T.get(a).iron<=T.get(b).iron?a:b);else if(bigOne(e))p=C.reduce((a,b)=>T.get(a).len<=T.get(b).len?a:b);
  else{const lo=Math.min(...C.map(i=>T.get(i).w)),ties=C.filter(i=>T.get(i).w<=lo*1.05+1),safe=pick(ties);p=e.type==='skirm'||rand()<.7||C.length<2?safe:pick(C.filter(i=>i!==safe))}
  e.path=L.P[p];e.rchose=true;const f=KIT.rfx.find(q=>q.p===p);if(f)f.life=1.4;else KIT.rfx.push({p,life:1.4});
  kitTell('routes',enemyPortrait(e.type,56),'The horde chooses its street','Where the streets part, every enemy takes the way with the least of your fire. Watch which street lights up, and leave none of them bare.')}
function cityGateHit(g,amt,e){if(g.dead)return;g.hp-=amt;g.hitT=.15;if(rand()<.3)part(g.x+rand(-40,40),g.y-rand(10,60),rand(-40,40),rand(-60,-20),rand(.3,.6),rand(3,5),pick(['#8a7458','#c9b48a']),'chunk');
  if(e&&e.def.ram&&rand()<.5){SFX.thump();G.shake=Math.max(G.shake,.2)}
  kitTell('cgate',towerIcon('bastion',1,56),'The great gate','Everything on foot stops at the city gate and breaks at it, so it is the best place to burn them. Rams hit it three times as hard. When it falls, the way to the keep is open.');
  if(g.hp<=0){g.hp=0;g.dead=true;g.fallT=1;G.shake=Math.max(G.shake,.9);SFX.boom();SFX.crumble();fx({k:'ring',x:g.x,y:g.y,r0:20,r1:200,life:.6,col:'255,200,140',lw:7});fx({k:'smash',x:g.x,y:g.y+10,r:150,life:2.4,seed:rand(99),D:false});
    for(let i=0;i<30;i++){const a=rand(TAU),s=rand(60,200);part(g.x,g.y-30,Math.cos(a)*s,Math.sin(a)*s*.6-90,rand(.5,1),rand(3,7),pick(['#8a7458','#c9b48a','#5e5444','#ffb347']),i%3?'dot':'chunk')}
    text('The gate is down',g.x,g.y-150,'#ff9b8c',26);for(const o of G.enemies)o.atGate=false}}
function gateHold(e,dt){const g=KIT.cgate;if(!g||g.dead||e.dead||e.pre||e.def.fly||e.state!=='walk'||e.under||e.def.abil==='siegetower')return;const gd=e.path.gateD;if(gd==null||e.d>gd+10)return;
  if(!e.atGate){if(e.d<gd-34-14*Math.min(8,g.held))return;e.atGate=true;e.gcd=rand(.2,.8)}
  g.now++;e.payT=Math.max(e.payT,dt*1.5+.02);e.gcd-=dt;if(e.gcd<=0){const D=e.def;e.gcd=D.rate||1.2;e.atkT=.4;cityGateHit(g,(D.dmg||6)*(1+.05*WV())*(D.ram?3:1)*(e.rageT>0?1.3:1)*foeHit(e),e)}}
/* a street on fire */
function fireStart(pi){const L=G.L,p=L.P[pi],own=p.own;if(!own)return false;const o={},pts=[];for(let d=own.d0;d<=own.d1;d+=56){pathAt(p,d,o);pts.push({x:o.x+rand(-10,10),y:o.y+rand(-8,8)})}
  const rain=G.rule==='storm',f={pi,d0:own.d0,d1:own.d1,pts,life:rain?11:22,T:rain?11:22,tick:0,ign:2};KIT.fires.push(f);KIT.rth=null;SFX.boom();G.shake=Math.max(G.shake,.25);
  if(!rain)for(const t of G.towers){if(t.dead||t.type==='gate')continue;if(pts.some(q=>d2(q.x,q.y,t.x,t.y)<95*95))igniteTower(t,1)}
  text(rain?'A street catches, the rain holds it':'A street is burning',pts[pts.length>>1].x,pts[pts.length>>1].y-60,'#ffb347',20);
  kitTell('fire',towerIcon('kiln',1,56),'The market burns','Whatever walks through a burning street catches fire, and the towers beside it catch too. The horde goes round by another street while it burns. A Moonwell puts out a fire in its reach.');return true}
function fireTick(dt){const L=G.L;for(let i=KIT.fires.length-1;i>=0;i--){const f=KIT.fires[i];f.life-=dt;
    for(const t of G.towers){if(t.dead||t.buildT<1)continue;if(t.type==='well'||t.def.heal){const r=reach(t);if(f.pts.some(q=>d2(q.x,q.y,t.x,t.y)<r*r)){f.life-=dt*2;if(rand()<dt*6){const q=pick(f.pts);part(q.x+rand(-14,14),q.y-rand(0,20),rand(-10,10),rand(-50,-20),rand(.6,1),rand(8,13),'rgba(220,235,245,.6)','smoke')}}}}
    f.tick-=dt;if(f.tick<=0){f.tick=.25;const p=L.P[f.pi];for(const e of G.enemies){if(e.dead||e.def.fly||e.pre)continue;const on=e.path===p&&e.d>f.d0-20&&e.d<f.d1+20;if(on||f.pts.some(q=>d2(q.x,q.y,e.x,e.y)<44*44)){e.burnT=Math.max(e.burnT,1.2);hurt(e,6*eggK(),'true',true,'fire')}}}
    f.ign-=dt;if(f.ign<=0){f.ign=5;if(G.rule!=='storm')for(const t of G.towers){if(t.dead||t.type==='gate'||rand()>.35)continue;if(f.pts.some(q=>d2(q.x,q.y,t.x,t.y)<95*95))igniteTower(t,1)}}
    if(f.life<=0){KIT.fires.splice(i,1);KIT.rth=null;const q=f.pts[f.pts.length>>1];text('The fire is out',q.x,q.y-50,'#cfe8ff',16);for(const q2 of f.pts)for(let k=0;k<3;k++)part(q2.x+rand(-14,14),q2.y-rand(0,16),rand(-10,10),rand(-50,-20),rand(.8,1.4),rand(9,15),'rgba(150,150,160,.5)','smoke')}}}

/* ---------- the living stage: things that happen by themselves (as EVENTS in 0489b-kit.js; warnFx is each one's moment before) ---------- */
function dropRocks(n,big){const ts=G.towers.filter(t=>!t.dead&&t.buildT>=1&&t.type!=='gate');if(!ts.length)return false;for(let i=0;i<n;i++){const t=pick(ts);KIT.rocks.push({x:t.x+rand(-22,22),y:t.y+rand(-6,12),t:-i*.35,T:1.5,big:!!big})}return true}
function rocksTick(dt){for(let i=KIT.rocks.length-1;i>=0;i--){const r=KIT.rocks[i];r.t+=dt;if(r.t<r.T)continue;KIT.rocks.splice(i,1);const R=r.big?58:46;SFX.thump();G.shake=Math.max(G.shake,r.big?.35:.2);
    fx({k:'smash',x:r.x,y:r.y,r:R+10,life:1.6,seed:rand(99),D:false});for(let k=0;k<12;k++){const a=rand(TAU),s=rand(40,140);part(r.x,r.y-6,Math.cos(a)*s,Math.sin(a)*s*.6-60,rand(.4,.8),rand(3,6),pick(['#8a7f96','#5b5266','#a99a86']),k%2?'dot':'chunk')}
    for(const t of G.towers){if(t.dead||t.type==='gate'||d2(t.x,t.y,r.x,r.y)>R*R)continue;hurtTower(t,t.maxHp*(r.big?.12:.09),null,'rock');t.dazeT=Math.max(t.dazeT||0,1.5);t.shakeT=.4}
    for(const e of G.enemies){if(e.dead||e.def.fly||e.under||d2(e.x,e.y,r.x,r.y)>R*R)continue;hurt(e,(r.big?80:60)*eggK(),'true',0,'blast');if(!e.dead)e.stunT=Math.max(e.stunT,.8)}}}
function surgeAct(){const L=G.L;let n=0;SFX.squelch();SFX.boom();G.shake=Math.max(G.shake,.35);
  for(const t of G.towers){if(t.dead||t.type==='gate')continue;if(seaLine(L,t.x)-t.y<150){hurtTower(t,t.maxHp*.07,null,'ice');t.dazeT=Math.max(t.dazeT||0,2);t.shakeT=.4;n++;for(let k=0;k<8;k++)part(t.x+rand(-20,20),t.y-rand(0,30),rand(-50,50),rand(-110,-40),rand(.4,.8),rand(3,5),pick(['#e6f6ff','#9fd8ee']),'dot')}}
  for(const e of G.enemies){if(e.dead||e.def.fly||e.under||e.pre)continue;if(seaLine(L,e.x)-e.y<110){e.stunT=Math.max(e.stunT,1.2);if(e.state==='walk')e.d=Math.max(2,e.d-30);hurt(e,40*eggK(),'true',0,'ice')}}
  if(L.tide)for(const e of G.enemies){if(e.dead||e.def.fly||e.path!==L.P[L.tide.path]||e.d<L.tide.d0||e.d>L.tide.d1)continue;e.stunT=Math.max(e.stunT,1);if(e.state==='walk')e.d=Math.max(2,e.d-50)}
  text(n?'A wave breaks over the shore':'A big wave breaks',CAM.x+VW/(2*CAM.z),CAM.y+130/CAM.z,'#bff0ff',20);
  kitTell('surge',towerIcon('well',1,56),'The sea surges','Now and then a big wave breaks over the shore: towers within reach of the sea are hurt and shaken, and whoever stands in the surf is knocked back.')}
function later(t,fn){KIT.later.push({t,fn})}
Object.assign(EVENTS,{
  knock1:[{id:'rockfall',from:2,every:[40,60],warn:.1,ok:()=>G.towers.length>0,act(){if(dropRocks(2+(rand()*2|0)))kitTell('rocks',towerIcon('bastion',1,56),'Stones from the dark','The mountain sheds stones now and then. Where a shadow grows on the ground, one is about to land: a tower there is hurt and shaken.')}},
    {id:'climb',from:2,every:[30,45],warn:2,ok:()=>G.spawning,warnFx(q){const L=G.L,j=pick(L.chain)[1],p=L.P[j],d=p.len*rand(.25,.7),o={};pathAt(p,d,o);KIT.climb={j,d,x:o.x,y:o.y,t:q.d.warn,T:q.d.warn}},
      act(){const c=KIT.climb;if(!c)return;KIT.climb=null;const n=3+Math.min(4,(G.wave/3)|0);for(let i=0;i<n;i++)later(i*.3,()=>sideSpawnAt('pale',c.j,c.d+rand(-30,30),'#3a3048'));SFX.squelch();
        kitTell('climb',enemyPortrait('pale',56),'Out of the dark','Pale crawlers climb up out of the chasm onto the stair. A violet glow on the road shows where, a moment before.')}}],
  knock2:[{id:'draft',from:2,every:[45,70],warn:2,ok:()=>(KIT.lamps||[]).some(l=>l.lit&&!l.eater),warnFx(q){const ls=KIT.lamps.filter(l=>l.lit&&!l.eater);q.lamp=pick(ls);q.lamp.warnT=q.d.warn},act(){}},
    {id:'rockfall',from:3,every:[50,75],warn:.1,ok:()=>G.towers.length>0,act(){dropRocks(2)}}],
  knock3:[{id:'shudder',from:2,every:[36,52],warn:2,ok:()=>!!KIT.door,warnFx(q){KIT.door.warnT=q.d.warn;SFX.groan()},act(){doorShudder()}}],
  salt1:[{id:'surge',from:2,every:[48,70],warn:2.5,ok:()=>true,warnFx(q){KIT.surge={t:q.d.warn,T:q.d.warn}},act(){surgeAct()}}],
  salt2:[{id:'surge',from:2,every:[42,62],warn:2.5,ok:()=>true,warnFx(q){KIT.surge={t:q.d.warn,T:q.d.warn}},act(){surgeAct()}}],
  salt3:[{id:'squall',from:2,every:[55,80],warn:1.5,ok:()=>KIT.squall<=0,warnFx(){SFX.thunder&&SFX.thunder()},act(){KIT.squall=15;text('A squall comes in off the sea',CAM.x+VW/(2*CAM.z),CAM.y+130/CAM.z,'#dfeaf2',20);
      kitTell('squall',towerIcon('roost',1,56),'A squall','For a while the fog banks swell and roll in further. The Lighthouse\'s beam still shows what is inside them.')}}],
  city1:[{id:'volley',from:2,every:[40,60],warn:1.2,ok:()=>G.enemies.some(e=>!e.dead&&!e.pre),warnFx(q){const v=crowdAt();KIT.volley=v?{x:v.x,y:v.y,t:-q.d.warn,T:1.3}:null;SFX.arrow&&SFX.arrow()},
      act(){const v=KIT.volley;if(!v)return;v.t=0;kitTell('volley',towerIcon('roost',1,56),"The city's archers",'The archers on the walls loose a volley at the thickest crowd now and then. It hurts the enemy, but the arrows fall on your crews too: towers under it cannot shoot for a moment.')}}],
  city2:[{id:'blaze',from:2,every:[30,44],warn:2.5,ok:()=>G.L.P.some((p,i)=>p.own&&!KIT.fires.some(f=>f.pi===i)),warnFx(q){const L=G.L,c=L.P.map((p,i)=>i).filter(i=>L.P[i].own&&!KIT.fires.some(f=>f.pi===i));KIT.fireWarn={pi:pick(c),t:q.d.warn}},
      act(){const w=KIT.fireWarn;KIT.fireWarn=null;if(w)fireStart(w.pi)}}],
  city3:[{id:'boulder',from:2,every:[34,50],warn:.1,ok:()=>G.towers.length>0,act(){if(dropRocks(2,true))kitTell('boulder',towerIcon('kiln',1,56),'Boulders over the walls','The Siege Lord\'s catapults beyond the field lob boulders at your towers. A growing shadow shows where one will land.')}}]});
/* the draft blows out the lamp it chose */
EVENTS.knock2[0].act=function(){const q=KIT.ev.find(x=>x.d===EVENTS.knock2[0]),l=q&&q.lamp;if(!l||!l.lit)return;l.lit=false;l.fuel=0;l.warnT=0;SFX.hum();text('A draft blows a lamp out',l.x,l.y-90,'#cfd8ff',17);
  for(let i=0;i<10;i++)part(l.x+rand(-8,8),l.y-60,rand(10,60),rand(-40,-10),rand(.6,1.1),rand(6,10),'rgba(70,60,90,.6)','smoke');
  kitTell('draft',towerIcon('roost',1,56),'A cold draft','Now and then a draft blows a lamp out: the flame flickers first. Tap it to light it again.')};
function doorShudder(){const d=KIT.door;if(!d)return;d.shake=1.2;G.shake=Math.max(G.shake,.5);SFX.boom();SFX.crumble();text('The door shudders',d.x,d.y-200,'#c9a8ff',22);fx({k:'ring',x:d.x,y:d.y,r0:30,r1:320,life:.7,col:'170,120,255',lw:6});
  for(const t of G.towers){if(t.dead||t.type==='gate'||d2(t.x,t.y,d.x,d.y)>320*320)continue;hurtTower(t,t.maxHp*.06,null);t.dazeT=Math.max(t.dazeT||0,2);t.shakeT=.4}
  if(G.spawning||G.enemies.some(e=>!e.dead)){for(let i=0;i<4;i++)G.spawns.push({t:G.waveT+.4+i*.3,type:'pale',p:0,ld:0,sh:0});G.spawns.sort((a,b)=>a.t-b.t)}
  kitTell('door',towerIcon('bastion',1,56),'The door shudders','Something on the other side hits the door: towers near it are shaken and hurt, and pale things squeeze out. Build back from the door.')}
function crowdAt(){let best=null,bn=0;for(const e of G.enemies){if(e.dead||e.pre||e.def.fly)continue;let n=0;for(const o of G.enemies)if(!o.dead&&d2(o.x,o.y,e.x,e.y)<90*90)n++;if(n>bn){bn=n;best=e}}return best}
function volleyTick(dt){const v=KIT.volley;if(!v||v.t<0)return;const was=v.t;v.t+=dt;if(was<.6&&v.t>=.6){SFX.arrow&&SFX.arrow();
    for(const e of G.enemies){if(e.dead||e.under||d2(e.x,e.y,v.x,v.y)>95*95)continue;hurt(e,45*eggK(),'phys',0,'arrow')}for(const t of G.towers){if(t.dead||t.type==='gate'||d2(t.x,t.y,v.x,v.y)>95*95)continue;t.dazeT=Math.max(t.dazeT||0,1.2)}}
  if(v.t>=v.T)KIT.volley=null}
/* an event's moment before, and which event it was (the draft remembers its lamp on its clock) */
{const w0=kitWarn;kitWarn=function(q){if(q.d.warnFx){q.d.warnFx(q);return}w0(q)}}

/* ---------- every frame ---------- */
function sideTick(dt){const L=G.L;
  for(let i=KIT.later.length-1;i>=0;i--){const q=KIT.later[i];q.t-=dt;if(q.t<=0){KIT.later.splice(i,1);q.fn()}}
  for(let i=KIT.runeFx.length-1;i>=0;i--){KIT.runeFx[i].life-=dt*1.5;if(KIT.runeFx[i].life<=0)KIT.runeFx.splice(i,1)}
  for(let i=KIT.rfx.length-1;i>=0;i--){KIT.rfx[i].life-=dt;if(KIT.rfx[i].life<=0)KIT.rfx.splice(i,1)}
  rocksTick(dt);volleyTick(dt);if(KIT.fires.length)fireTick(dt);if(KIT.squall>0)KIT.squall-=dt;
  if(KIT.climb){KIT.climb.t-=dt;if(rand()<dt*14)part(KIT.climb.x+rand(-30,30),KIT.climb.y+rand(-10,10),0,rand(-50,-20),rand(.5,.9),rand(2.5,4),'#b99cff','dot')}
  if(KIT.fireWarn){KIT.fireWarn.t-=dt;const p=L.P[KIT.fireWarn.pi];if(p.own&&rand()<dt*20){const o={};pathAt(p,rand(p.own.d0,p.own.d1),o);part(o.x+rand(-20,20),o.y-rand(0,10),rand(-10,10),rand(-50,-25),rand(.8,1.3),rand(8,14),'rgba(90,80,80,.55)','smoke')}}
  if(KIT.surge&&KIT.surge.t>0)KIT.surge.t-=dt;
  for(const l of KIT.lamps||[]){if(l.eater&&(l.eater.dead||l.eater.drinkL!==l))l.eater=null;if(l.warnT>0)l.warnT-=dt;if(l.flash>0)l.flash-=dt*2;if(l.lit&&!l.eater&&l.fuel<1)l.fuel=Math.min(1,l.fuel+dt*.05)}
  const d=KIT.door;if(d){if(d.shake>0)d.shake-=dt;if(d.warnT>0){d.warnT-=dt;d.shake=Math.max(d.shake,.25+.25*Math.sin(G.time*30))}d.open=lerp(d.open,d.want,Math.min(1,dt*.8))}
  if(L.tide){KIT.tideK=clamp(KIT.tideK+(KIT.tideOn?dt/4:-dt/5),0,1)}
  const g=KIT.cgate;if(g){g.held=g.now;g.now=0;if(g.hitT>0)g.hitT-=dt;if(g.fallT>0)g.fallT-=dt}}
{const u0=update;update=function(dt){const L=G.L;if(L&&L.side&&L.dark)sideLights();u0(dt);if(L&&L.side&&!G.demo)sideTick(dt)}}
/* the squall swells the fog */
{const f0=fogs;fogs=function(){const F=f0();if(KIT.squall>0){const k=1+.45*Math.min(1,KIT.squall/2,(15-KIT.squall)/2+.0001);for(const f of F){f.rx*=k;f.ry*=k}}return F}}
function sideEnemy(e,dt){const L=G.L;
  if(L.citygate)gateHold(e,dt);
  if(L.tide&&KIT.tideOn&&!e.def.fly&&!e.dead&&!e.pre){const p0=L.P[L.tide.path];if(e.path===p0){if(e.d<L.forkD-6)e.path=L.P[1-L.tide.path];else if(KIT.tideK>.6&&e.d>L.tide.d0&&e.d<L.tide.d1){e.slowF=Math.max(e.slowT>0?e.slowF:0,.5);e.slowT=Math.max(e.slowT,.15);
      if(rand()<dt*5)part(e.x+rand(-8,8),e.y,rand(-20,20),rand(-40,-15),rand(.3,.5),rand(2.5,4),'rgba(230,248,255,.8)','dot');
      kitTell('wade',enemyPortrait(e.type,56),'Caught by the tide','Whoever is on the causeway when the tide comes in wades through it at half its pace. The rest go round by the dunes.')}}}
  if(L.routes&&!e.rchose&&!e.def.fly&&!e.dead&&!e.pre&&e.path.rgroup){const f=e.path.rfork;if(e.d>f-Math.max(60,(e.v||e.def.spd)*3)&&e.d<f)chooseRoute(e)}}
{const u0=updEnemy;updEnemy=function(e,dt){const L=G.L,side=L&&L.side&&!G.demo;if(side)sideEnemy(e,dt);u0(e,dt);
  if(side&&!e.dead){if(L.dark)e.dk=!lightAt(e.x,aimY(e));if(e.litT>0){e.litT-=dt;e.fog=false}}}}
/* the waves: the tide comes in or goes out, the black ships come in (0490h-ships.js) */
{const s0=startWave;startWave=function(){const w0=G.wave;s0();const L=G.L;if(G.wave===w0||!L||!L.side)return;
  if(L.tide){const on=tideWave(G.wave);if(on!==KIT.tideOn){KIT.tideOn=on;text(on?'The tide is coming in':'The tide goes out',CAM.x+VW/(2*CAM.z),CAM.y+130/CAM.z,'#bff0ff',22);SFX.squelch();
      if(on)kitTell('tide',towerIcon('well',1,56),'The tide','On a wave with a wave mark beside its skull the sea drowns the causeway: everything goes round by the dunes, and whoever is caught on it wades.')}}
  if(L.shipAt){let n=0;for(const g of G.waves[G.wave]||[])if(L.shipAt[g[4]]){shipCall(g[4]);n++}
    if(n)kitTell('ships',enemyPortrait('corsair',56),'The black ships',L.landings?'Every wave black ships put in at two of the four landings and their raiders come ashore down a plank, one at a time. The skulls on the beach show where, before the wave.':'Raiders from the sea come in black ships: each puts in by the beach and its raiders come ashore down a plank, one at a time.')}}}
/* the tide's mark beside a wave's skull */
{const w0=kitWaveSun;kitWaveSun=function(c,t){w0(c,t);const L=G.L;if(!L||!L.tide||!tideWave(G.wave+1))return;c.save();c.translate(-24,-20);glow(c,0,0,18,'120,210,255',.7);
  c.beginPath();c.moveTo(-11,4);c.quadraticCurveTo(-6,-10,1,-6);c.quadraticCurveTo(-3,-3,0,1);c.quadraticCurveTo(5,-2,11,4);c.closePath();fs(c,'#6cc8dc',OUT,2);
  c.strokeStyle='#e6f6ff';c.lineWidth=1.6;c.beginPath();c.moveTo(-6,-3);c.quadraticCurveTo(-2,-8,1,-6);c.stroke();c.restore()}}

/* ---------- the Lighthouse: a road tower on its rock (The Lighthouse's golden site) ----------
   Its turning beam (reach 460) stuns whatever it crosses, hurts it a little and shows it through the fog. It does not shoot.
   0490k-works.js replaces its numbers and its tick. */
TOWERS.lighthouse={names:['Lighthouse'],role:'Its turning beam stuns whatever it crosses and shows it through the fog',desc:'The old light on its rock. The beam turns all night and day: whatever it crosses is dazzled for a moment and can be seen through the fog for a while. It does not shoot.',
  up:[''],cost:[160],hp:[650],armor:[.2],block:[0],range:[460],dmg:[24],rate:[0],top:[150],max:1,only:'The Lighthouse'};
TWIN_TICK.lighthouse=(t,dt)=>{if(t.buildT<1)return;const q=t.q;q.ang=((q.ang==null?-.6:q.ang)+dt*.57)%TAU;t.aim=q.ang;const r=reach(t),r2=r*r,a=q.ang;let n=0;
  for(const e of G.enemies){if(e.dead||e.pre||e.under)continue;const dx=e.x-t.x,dy=e.y-t.y,d=dx*dx+dy*dy;if(d>r2||d<30*30)continue;let da=Math.atan2(dy,dx)-a;da=Math.atan2(Math.sin(da),Math.cos(da));if(Math.abs(da)>.1)continue;
    e.litT=4;if(G.time-(e.beamAt||-9)>2){e.beamAt=G.time;e.stunT=Math.max(e.stunT,e.def.boss?.25:.8);hurt(e,TS(t,'dmg')*rally(t.x,t.y),'magic',true);n++;part(e.x,aimY(e),0,rand(-30,-10),.4,4,'#fff6c8','star')}}
  if(n){t.fire=1;if(G.time-(q.zap||-9)>.8){q.zap=G.time;SFX.shot('obelisk',t.x)}}};
if(!TOWER_ART.lighthouse){const f=(D)=>function(c,l,st){const t=st.t||0;shadow(c,30,9,1);c.save();
  poly(c,[-34,0,-26,-26,24,-28,34,0]);fs(c,D?'#2a1c22':'#6d6a74');poly(c,[-18,-24,-13,-120,13,-120,18,-24]);fs(c,D?'#2a2028':'#f2efe6');
  for(const y of[-50,-90]){poly(c,[-17,y+12,-16,y,16,y,17,y+12]);fs(c,D?'#5a0a10':'#c8242a',null)}rr(c,-19,-126,38,8,2);fs(c,'#3a3036');rr(c,-12,-148,24,22,3);fs(c,D?'#ff6a5a':'#fff3c0');
  poly(c,[-15,-148,0,-162,15,-148]);fs(c,D?'#5a0a10':'#c8242a');const a=st.aim||0;glow(c,Math.cos(a)*10,-137,26,D?'255,60,40':'255,240,180',.7+.3*(st.fire||0));c.restore()};
  TOWER_ART.lighthouse=f(false);DTOWER_ART.lighthouse=f(true)}

/* ---------- pictures: into the ground ---------- */
{const g0=groundUnder;groundUnder=(c,L,dz)=>{g0(c,L,dz);if(L.side)sideUnder(c,L)}}
{const g0=groundOver;groundOver=(c,L,dz)=>{g0(c,L,dz);if(L.side)sideOver(c,L)}}
function sideUnder(c,L){const R=rng(L.seed+501);
  if(typeof SIDE_GROUND!=='undefined'&&SIDE_GROUND[L.theme]){const far=(x,y,m)=>roadNear(L,x,y).d>m;try{SIDE_GROUND[L.theme](c,R,FW,FH,far)}catch(err){}}
  /* the chasm: a hole in the mountain's floor with a violet glow far down */
  const ch=L.chasm;if(ch){c.save();ell(c,ch.x,ch.y+18,ch.rx+26,ch.ry+20);c.fillStyle='rgba(10,6,16,.45)';c.fill();c.beginPath();for(let i=0;i<=48;i++){const a=i/48*TAU,j=1+(R()-.5)*.08;const x=ch.x+Math.cos(a)*ch.rx*j,y=ch.y+Math.sin(a)*ch.ry*j;i?c.lineTo(x,y):c.moveTo(x,y)}c.closePath();
    c.fillStyle='#120c1a';c.fill();c.lineWidth=5;c.strokeStyle='#2b2236';c.stroke();c.save();c.clip();
    for(let k=0;k<5;k++){ell(c,ch.x,ch.y+k*14,ch.rx*(.92-k*.14),ch.ry*(.9-k*.15));c.fillStyle=`rgba(${20+k*8},${10+k*4},${36+k*14},${.5})`;c.fill()}
    const gr=c.createRadialGradient(ch.x,ch.y+60,10,ch.x,ch.y+60,ch.rx*.7);gr.addColorStop(0,'rgba(150,100,255,.35)');gr.addColorStop(1,'rgba(150,100,255,0)');c.fillStyle=gr;c.fillRect(ch.x-ch.rx,ch.y-ch.ry,ch.rx*2,ch.ry*2);
    c.strokeStyle='rgba(60,48,76,.8)';c.lineWidth=3;for(let i=0;i<14;i++){const a=R()*TAU,x=ch.x+Math.cos(a)*ch.rx*.98,y=ch.y+Math.sin(a)*ch.ry*.98;c.beginPath();c.moveTo(x,y);c.lineTo(x+(ch.x-x)*.12,y+40+R()*40);c.stroke()}c.restore();c.restore()}
  /* the market square, the wall's ditch */
  if(L.fire){c.save();ell(c,1040,600,210,92);c.fillStyle='rgba(60,50,40,.25)';c.fill();ell(c,1040,592,200,86);c.fillStyle='#bfb29a';c.fill();c.strokeStyle='rgba(90,78,60,.35)';c.lineWidth=1.4;
    for(let r=30;r<200;r+=22){ell(c,1040,592,r,r*.43);c.stroke()}c.restore()}
  if(L.wall){c.save();c.fillStyle='rgba(40,34,28,.35)';c.fillRect(-OX-200,L.wall.y+4,FW+2*OX+400,26);c.restore()}}
function sideOver(c,L){const o={},R=rng(L.seed+502);
  /* the sea, over the roads: the landing roads begin in the surf */
  const s=L.sea;if(s){c.save();c.beginPath();if(s.y){c.rect(-OX-200,s.y,FW+2*OX+400,FH-s.y+200)}else{c.moveTo(560,FH+200);c.lineTo(560,1050);for(let x=560;x<=FW+400;x+=40)c.lineTo(x,1080-.25*(x-600)+Math.sin(x*.02)*6);c.lineTo(FW+400,FH+200)}c.closePath();
    const y0=s.y||700,gr=c.createLinearGradient(0,y0,0,FH);gr.addColorStop(0,'#5fc0d0');gr.addColorStop(.25,'#2f93b4');gr.addColorStop(1,'#1d6a94');c.fillStyle=gr;c.fill();c.lineWidth=14;c.strokeStyle='rgba(250,240,210,.55)';c.stroke();c.lineWidth=5;c.strokeStyle='rgba(255,255,255,.7)';c.stroke();
    c.clip();c.strokeStyle='rgba(255,255,255,.22)';c.lineWidth=2;c.lineCap='round';for(let i=0,n=Math.round(140*FW*FH/921600);i<n;i++){const x=R()*FW,y=R()*FH,w=14+R()*30;c.beginPath();c.moveTo(x-w,y);c.quadraticCurveTo(x,y-5,x+w,y);c.stroke()}c.restore()}

  /* the broken ends of the stair: slabs falling away into the dark */
  for(const r of L.runes||[]){const p=L.P[r.from],a=p.pts,e=a[a.length-1],q=a[Math.max(0,a.length-6)];let dx=e[0]-q[0],dy=e[1]-q[1];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;c.save();
    for(let i=0;i<4;i++){const x=e[0]+dx*(14+i*22),y=e[1]+dy*(14+i*22)+i*i*3;c.save();c.translate(x,y);c.rotate(Math.atan2(dy,dx)+(i%2?.2:-.15)*i);c.globalAlpha=1-i*.22;rr(c,-12+i,-16+i*2,24-i*2,32-i*4,3);fs(c,'#8f879c','#1f1a28',2);c.restore()}c.restore()}
  /* the wall, as a footing under its pieces; the city gate's road */
  if(L.wall){c.save();c.fillStyle='#7d7262';c.fillRect(-OX-200,L.wall.y-8,FW+2*OX+400,22);c.restore()}}

/* ---------- pictures: on the ground, every frame ---------- */
/* the tide stops short of the road's two ends (the causeway's start and end), so nothing walks in or out through the water */
/* the water's two ends curve down to the sea like the end of a bay (a smooth step over 280, starting 60 inside the stretch); the road stays dry 60 short
   of each end */
function tideDry(L,x){const t=L.tide,p=L.P[t.path],o={};pathAt(p,t.d0,o);const x0=o.x+60;pathAt(p,t.d1,o);const x1=o.x-60,r=280,f=u=>{u=Math.min(1,u);return u*u*(3-2*u)*340};
  return x<x0?f((x0-x)/r):x>x1?f((x-x1)/r):0}
/* the tide is the sea coming in: wet sand ahead, pale water at its edge deepening to the sea's blue, drifting troughs, swells with white crests, glints
   and a breathing foam line. The edge never goes below the sea's own edge (there it is the shore) */
function tideDraw(c,t,L,s){const k=ease.inOut?ease.inOut(KIT.tideK):KIT.tideK,a=Math.min(1,k*1.4),top=lerp(s.y,s.y-250,k),X0=VB.x-40,X1=VB.x+VB.w+40,st=20;
  const E=x=>Math.min(s.y-4,top+Math.sin(x*.02+t*1.4)*7+Math.sin(x*.053-t*.8)*3+tideDry(L,x));
  let xa=X1,xb=X0;for(let x=X0;x<=X1;x+=st)if(E(x)<s.y-34){if(x<xa)xa=x;xb=x}   /* where the water is deep enough for swells */
  const run=(f,dy,u0,u1)=>{c.beginPath();for(let x=u0;x<=u1;x+=st){const y=f(x)+dy;x===u0?c.moveTo(x,y):c.lineTo(x,y)}};
  c.save();c.lineCap='round';c.lineJoin='round';
  run(E,-7,X0,X1);c.strokeStyle=`rgba(96,74,44,${.16*a})`;c.lineWidth=26;c.stroke();
  run(E,0,X0,X1);c.lineTo(X1,FH+40);c.lineTo(X0,FH+40);c.closePath();
  const span=s.y+70-top,p=clamp((s.y-top)/span,.05,.95),g=c.createLinearGradient(0,top,0,s.y+70);
  g.addColorStop(0,`rgba(150,226,228,${.58*a})`);g.addColorStop(p*.4,`rgba(76,182,204,${.74*a})`);g.addColorStop(p,`rgba(40,138,172,${.86*a})`);g.addColorStop(1,'rgba(40,138,172,0)');
  c.fillStyle=g;c.fill();
  if(xb>xa){c.save();c.clip();
    for(let j=0;j<3;j++){const ph=(t*.07+j/3)%1;run(x=>lerp(s.y+10,E(x)+34,ph)+Math.sin(x*.012+j*2+t*.5)*10,0,xa,xb);c.strokeStyle=`rgba(20,96,130,${.14*a*Math.sin(ph*Math.PI)})`;c.lineWidth=24;c.stroke()}
    c.setLineDash([46,22,18,26]);
    for(let j=0;j<4;j++){const ph=(t*.16+j/4)%1,al=Math.sin(ph*Math.PI)*(1-ph*.45);run(x=>lerp(s.y+4,E(x)+12,ph)+Math.sin(x*.03+t*1.2+j*1.7)*5,0,xa,xb);c.lineDashOffset=-j*37-t*14;
      c.strokeStyle=`rgba(255,255,255,${.55*a*al})`;c.lineWidth=2.4+2.2*(1-ph);c.stroke()}
    c.setLineDash([]);c.globalCompositeOperation='lighter';
    for(let i=0;i<18;i++){const T=t*.7+i*.618,n=Math.floor(T),u=T-n,h=Math.sin(i*12.9898+n*78.233)*43758.5453,f=h-Math.floor(h),x=xa+f*(xb-xa),ey=E(x),y=lerp(ey+18,s.y-8,Math.sin(h*1.7)*.5+.5),r=4+5*Math.sin(u*Math.PI);
      if(y<ey+12)continue;c.strokeStyle=`rgba(255,255,236,${.55*a*Math.sin(u*Math.PI)})`;c.lineWidth=1.8;c.beginPath();c.moveTo(x-r*1.4,y);c.lineTo(x+r*.6,y);c.moveTo(x-r*.2,y+4);c.lineTo(x+r*1.5,y+4);c.stroke()}
    c.restore()}
  const br=Math.sin(t*1.5)*.5+.5;
  run(E,-br*5,X0,X1);c.strokeStyle=`rgba(255,255,255,${.22*a})`;c.lineWidth=14;c.stroke();c.strokeStyle=`rgba(255,255,255,${.85*a})`;c.lineWidth=3.6;c.stroke();
  c.setLineDash([10,9,4,12]);c.lineDashOffset=t*9;run(x=>E(x)+10+Math.sin(x*.07+t*2)*2.5,0,X0,X1);c.strokeStyle=`rgba(255,255,255,${.5*a})`;c.lineWidth=2.4;c.stroke();c.setLineDash([]);
  c.restore()}
{const g0=kitGroundLive;kitGroundLive=function(c,t){g0(c,t);const L=G.L;if(L&&L.side&&L.P)sideGround(c,t)}}
function sideGround(c,t){const L=G.L,o={};
  for(const r of L.runes||[]){const f=KIT.runeFx.find(q=>q.r===r),fl=f?f.life:0;for(const q of[r.a,r.b]){const a=.45+.2*Math.sin(t*2.4+q.x)+fl*.5,gr=c.createRadialGradient(q.x,q.y,4,q.x,q.y,64);gr.addColorStop(0,`rgba(170,120,255,${a*.8})`);gr.addColorStop(1,'rgba(170,120,255,0)');
    c.fillStyle=gr;ell(c,q.x,q.y,64,30);c.fill();c.strokeStyle='#b99cff';c.lineWidth=2.2;c.setLineDash([7,6]);c.lineDashOffset=(q===r.a?1:-1)*t*24;ell(c,q.x,q.y,44,20);c.stroke();c.setLineDash([])}}
  const cl=KIT.climb;if(cl&&cl.t>0){const u=1-cl.t/cl.T;glow(c,cl.x,cl.y,40+u*40,'160,110,255',.4+u*.5)}
  for(const l of KIT.lamps||[])if(l.lit)glow(c,l.x,l.y-6,110,'255,190,90',.28*(.6+.4*l.fuel));
  for(const r of KIT.rocks){const u=clamp(r.t/r.T,0,1);c.fillStyle=`rgba(20,14,26,${.15+u*.35})`;ell(c,r.x,r.y,(r.big?40:30)*(.4+.6*u),(r.big?17:13)*(.4+.6*u));c.fill();
    c.strokeStyle=`rgba(255,${r.big?150:200},120,${.4+.4*Math.sin(t*16)})`;c.lineWidth=2;c.setLineDash([5,5]);ell(c,r.x,r.y,r.big?58:46,(r.big?58:46)*.45);c.stroke();c.setLineDash([])}
  /* the sea's edge breathing, the tide over the causeway, the surge coming in */
  const s=L.sea;if(s){c.save();c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=3;c.lineCap='round';for(let k=0;k<2;k++){const ph=(t*.35+k*.5)%1;c.globalAlpha=Math.sin(ph*Math.PI)*.8;c.beginPath();
      for(let x=VB.x-40;x<=VB.x+VB.w+40;x+=30){const y=seaLine(L,x)+ph*16-4+Math.sin(x*.03+t)*3;if(y>1e8)continue;x<=VB.x-40?c.moveTo(x,y):c.lineTo(x,y)}c.stroke()}c.restore()}
  if(L.tide&&KIT.tideK>0)tideDraw(c,t,L,s);
  const sg=KIT.surge;if(sg&&sg.t>0&&s){const u=1-sg.t/sg.T;c.save();c.strokeStyle=`rgba(255,255,255,${.4+.5*u})`;c.lineWidth=6+u*6;c.beginPath();for(let x=VB.x-40;x<=VB.x+VB.w+40;x+=30){const y=seaLine(L,x)+lerp(260,10,u)+Math.sin(x*.025+t*3)*6;if(y>1e8)continue;x<=VB.x-40?c.moveTo(x,y):c.lineTo(x,y)}c.stroke();c.restore()}
  /* the Lighthouse's beam across the ground: a warm wedge, brighter near the rock; a glint where it crosses the sea */
  for(const tw of G.towers){if(tw.type!=='lighthouse'||tw.dead||tw.buildT<1)continue;const a=tw.q.ang||0,R=reach(tw),x0=tw.x,y0=tw.y-6;c.save();
    const gr=c.createRadialGradient(x0,y0,24,x0,y0,R);gr.addColorStop(0,'rgba(255,248,215,.34)');gr.addColorStop(.6,'rgba(255,244,205,.16)');gr.addColorStop(1,'rgba(255,244,205,0)');c.fillStyle=gr;
    c.beginPath();c.moveTo(x0,y0);c.arc(x0,y0,R,a-.1,a+.1);c.closePath();c.fill();c.strokeStyle='rgba(255,250,225,.3)';c.lineWidth=2;c.setLineDash([10,14]);c.lineDashOffset=-G.time*40;
    c.beginPath();c.moveTo(x0+Math.cos(a)*30,y0+Math.sin(a)*30);c.lineTo(x0+Math.cos(a)*R*.92,y0+Math.sin(a)*R*.92);c.stroke();c.setLineDash([]);c.restore()}
  /* the chosen street lights up; a street about to burn smokes */
  for(const f of KIT.rfx){const p=L.P[f.p],a=Math.min(1,f.life);for(let i=0;i<4;i++){pathAt(p,p.rfork+30+i*34+(t*40%34),o);c.save();c.translate(o.x,o.y);c.rotate(Math.atan2(o.ty,o.tx));c.globalAlpha=a*(1-i*.18);
      poly(c,[-10,-13,7,0,-10,13,-4,0]);fs(c,'#ffd36b',OUT,2);c.restore()}}
  for(const f of KIT.fires){const a=Math.min(1,f.life/2);for(const q of f.pts){glow(c,q.x,q.y,70,'255,140,40',.45*a);c.fillStyle=`rgba(40,20,10,${.35*a})`;ell(c,q.x,q.y+2,30,12);c.fill()}}
  const v=KIT.volley;if(v){const u=v.t<0?1+v.t/1.2:1;c.strokeStyle=`rgba(255,220,140,${.4+.4*Math.sin(t*14)})`;c.lineWidth=2.4;c.setLineDash([6,6]);ell(c,v.x,v.y,95,42);c.stroke();c.setLineDash([]);c.fillStyle=`rgba(255,220,140,${.12*u})`;ell(c,v.x,v.y,95,42);c.fill()}}

/* ---------- pictures: standing among the rest ---------- */
{const i0=kitItems;kitItems=function(I){i0(I);const L=G.L;if(L&&L.side&&L.P)sideItems(I)}}
const RUNE_C=['170,120,255','#a07cff','#e2d4ff'];
function sideItems(I){const L=G.L;
  for(const r of L.runes||[])for(const q of[r.a,r.b])for(let i=0;i<6;i++){const a=-Math.PI/2+i*TAU/6+.3,x=q.x+Math.cos(a)*56,y=q.y+Math.sin(a)*25,h=30+(i%3)*8,lit=.6+.4*Math.sin(G.time*2+i);
    I.push({y,k:15,o:{x,y,draw:c=>{if(typeof drawRuneStone==='function'){c.save();c.translate(x,y);drawRuneStone(c,h,RUNE_C[0],true,G.time+i);c.restore()}else gateStone(c,x,y,h,RUNE_C,true)}}})}
  for(const l of KIT.lamps||[])I.push({y:l.y,k:15,o:{x:l.x,y:l.y,draw:(c,t)=>lampDraw(c,l,t)}});
  const d=KIT.door;if(d)I.push({y:d.y-2,k:15,o:{x:d.x,y:d.y,draw:(c,t)=>doorDraw(c,d,t)}});
  for(const t of G.towers)if(t.ally&&!t.dead){const x=t.x+36,y=t.y+8;I.push({y,k:15,o:{x,y,draw:(c,tt)=>{c.save();c.translate(x,y);if(typeof drawClanBanner==='function'){c.scale(.7,.7);drawClanBanner(c,tt+x)}else{line(c,0,0,0,-60,OUT,4);line(c,0,0,0,-60,'#6b4a2e',2.4);const w=Math.sin(tt*2.4+x)*3;poly(c,[0,-58,26+w,-52,24+w,-36,0,-40]);fs(c,'#4f8a3a')}c.restore()}}})}
  for(const f of KIT.fires){const a=Math.min(1,f.life/2);f.pts.forEach((q,k)=>{I.push({y:q.y,k:15,o:{x:q.x,y:q.y,draw:(c,t)=>{c.save();c.translate(q.x,q.y);c.globalAlpha=a;c.scale(1.5,1.5);towerFlame(c,-7,0,1,t+k,0);towerFlame(c,7,-3,.8,t+k*1.7,1);c.restore()}}})})}
  /* 120-wide stretches would leave gaps of 54 and 94 beside the gate (its towers' feet are 104 either side of it at its .66 scale), so a stretch of wall
     runs from the last whole one into each gate tower */
  const g=KIT.cgate,W=L.wall;if(W){let lx=null,rx=null;for(let x=-OX-60;x<FW+OX+60;x+=120){if(g&&Math.abs(x-g.x)<190){if(x<g.x&&lx==null)lx=x-62;if(x>g.x)rx=x+62;continue}const xx=x;I.push({y:W.y,k:15,o:{x:xx,y:W.y,draw:c=>wallDraw(c,xx,W.y)}})}
    if(g)for(const[a,b]of[[lx,g.x-90],[g.x+90,rx]]){if(a==null||b==null||b-a<8)continue;const m=(a+b)/2,hw=(b-a)/2;I.push({y:W.y,k:15,o:{x:m,y:W.y,draw:c=>wallDraw(c,m,W.y,hw)}})}}
  if(g)I.push({y:g.y,k:15,o:{x:g.x,y:g.y,draw:(c,t)=>cityGateDraw(c,g,t)}})}
function lampDraw(c,l,t){const dim=l.eater?.6+.4*Math.sin(t*20):l.warnT>0?.5+.5*Math.sin(t*34):0;c.save();c.translate(l.x,l.y);
  if(typeof drawLampStand==='function')drawLampStand(c,t+l.x,l.lit,dim);
  else{shadow(c,20,6,1);rr(c,-16,-10,32,12,3);fs(c,'#5b5266');for(const s of[-1,1]){line(c,s*12,-8,s*4,-56,OUT,4);line(c,s*12,-8,s*4,-56,'#3a3240',2.4)}ell(c,0,-58,14,6);fs(c,'#2a2430');
    if(l.lit){const f=1-dim*.6;c.beginPath();c.moveTo(-10*f,-60);c.quadraticCurveTo(-8*f,-80*f-10,0,-92*f+4*Math.sin(t*12));c.quadraticCurveTo(8*f,-80*f-10,10*f,-60);c.closePath();fs(c,'#ffb347',null);ell(c,0,-66,5*f,8*f);c.fillStyle='#fff3c0';c.fill()}}
  if(l.flash>0)glow(c,0,-66,60,'255,230,160',l.flash);if(!l.lit&&G.mode==='play'&&!G.demo){c.globalAlpha=.6+.3*Math.sin(t*3);c.fillStyle='#ffe08a';c.font='800 14px "Alegreya Sans",sans-serif';c.textAlign='center';c.fillText(LAMP_COST+'g',0,-74)}c.restore()}
function doorDraw(c,d,t){const sh=Math.max(0,d.shake);c.save();c.translate(d.x+(sh>0?Math.sin(t*70)*3*Math.min(1,sh):0),d.y);c.scale(.62,.62);
  if(typeof drawDoor==='function')drawDoor(c,t,d.open,Math.min(1,sh));
  else{poly(c,[-200,0,-180,-300,180,-300,200,0]);fs(c,'#3a3442');rr(c,-150,-260,300,260,8);fs(c,'#5b5266');const w=150*d.open;c.fillStyle='#0c0814';c.fillRect(-w,-250,w*2,250);glow(c,0,-120,90*d.open+20,'170,120,255',.6);
    for(const s of[-1,1]){rr(c,s>0?w:-150,-250,150-w,250,4);fs(c,'#6b6276');ell(c,s*80,-120,18,18);c.lineWidth=5;c.strokeStyle='#2a2430';c.stroke()}}
  c.restore()}
function wallDraw(c,x,y,hw){hw=hw||62;c.save();c.translate(x,y);shadow(c,hw+2,8,1);rr(c,-hw,-66,hw*2,70,2);fs(c,'#b9ae98','#4a4234',2.4);c.save();c.beginPath();c.rect(-hw+2,-66,hw*2-4,70);c.clip();c.fillStyle='rgba(90,78,60,.25)';
  const nb=Math.ceil(hw*2/25)+1;for(let r=0;r<4;r++)for(let k=0;k<nb;k++)c.fillRect(-hw+2+k*25+(r%2)*12-(r%2?25:0),-62+r*16,22,1.6);c.restore();
  const nm=Math.max(1,Math.round((hw*2-15)/22)+1),gap=nm>1?(hw*2-15)/(nm-1):0;for(let k=0;k<nm;k++){rr(c,-hw+k*gap,-80,15,16,1.5);fs(c,'#c9bea8','#4a4234',2)}rr(c,-hw,-66,hw*2,8,1);c.fillStyle='rgba(60,50,40,.35)';c.fill();c.restore()}
function cityGateDraw(c,g,t){c.save();c.translate(g.x,g.y);const hp=g.dead?0:g.hp/g.maxHp;
  if(g.hitT>0)c.translate(Math.sin(t*90)*2,0);
  if(typeof drawCityGate==='function'){c.save();c.scale(.66,.66);drawCityGate(c,t,hp);c.restore()}
  else{shadow(c,110,14,1);for(const s of[-1,1]){rr(c,s*80-34,-150,68,152,6);fs(c,'#c9bea8','#4a4234',2.6);for(let k=0;k<3;k++){rr(c,s*80-34+k*24,-166,16,18,2);fs(c,'#d8cdb6','#4a4234',2)}}
    rr(c,-50,-120,100,122,4);fs(c,'#b9ae98','#4a4234',2.4);if(hp>0){rr(c,-34,-92,68,94,30);fs(c,hp>.5?'#7a5232':'#5e3e24','#2b2130',2.4);c.strokeStyle='#3a3036';c.lineWidth=3;for(const y of[-70,-40,-12]){c.beginPath();c.moveTo(-32,y);c.lineTo(32,y);c.stroke()}}
    else{rr(c,-34,-92,68,94,30);c.fillStyle='#1a1410';c.fill();for(let k=0;k<5;k++){ell(c,-30+k*15,-4,10,6);fs(c,'#8a7f68')}}
    for(const s of[-1,1]){const w=Math.sin(t*2.2+s)*4;line(c,s*80,-166,s*80,-214,OUT,4);line(c,s*80,-166,s*80,-214,'#6b4a2e',2.4);poly(c,[s*80,-212,s*80+30+w,-204,s*80+28+w,-186,s*80,-192]);fs(c,'#2f5fb0')}}
  c.restore()}

/* ---------- pictures: over everything ---------- */
{const t0=kitTop;kitTop=function(c,t){t0(c,t);const L=G.L;if(L&&L.side&&L.P)sideTop(c,t)}}
function sideTop(c,t){const L=G.L;
  /* stones and boulders falling */
  for(const r of KIT.rocks){if(r.t<0)continue;const u=clamp(r.t/r.T,0,1),y=r.y-lerp(520,0,u*u);c.save();c.translate(r.x,y);c.rotate(u*6);const s=r.big?15:11;poly(c,[-s,-s*.4,-s*.4,-s,s*.6,-s*.8,s,s*.1,s*.3,s*.9,-s*.7,s*.7]);fs(c,r.big?'#8a7458':'#6d6478',OUT,2);c.restore()}
  /* the volley: arrows coming down */
  const v=KIT.volley;if(v&&v.t>=0&&v.t<.7){const u=v.t/.6;c.strokeStyle='rgba(60,40,30,.85)';c.lineWidth=2;c.lineCap='round';const R=rng(v.x|0);for(let i=0;i<26;i++){const x=v.x+(R()-.5)*170,y=v.y+(R()-.5)*76-lerp(380,0,clamp(u-R()*.3,0,1));c.beginPath();c.moveTo(x,y);c.lineTo(x+4,y+16);c.stroke()}}
  /* the city gate's health */
  const g=KIT.cgate;if(g&&!g.dead&&g.hp<g.maxHp){const w=150,x=g.x-w/2,y=g.y-180;rr(c,x-2,y-2,w+4,12,4);c.fillStyle='rgba(20,16,30,.8)';c.fill();rr(c,x,y,w*g.hp/g.maxHp,8,3);c.fillStyle=g.hitT>0?'#ffe08a':'#e6c76e';c.fill()}}
/* sea fog: the fen's white fog reads as glare on pale sand; the coast's is cooler and thinner */
{const f0=fogSprite;fogSprite=function(i,f){const L=G.L;if(!L||L.theme!=='coast'||DEAD)return f0(i,f);const key='c'+i;let s=FOGSPR.get(key);if(s)return s;s=document.createElement('canvas');const w=f[2]*2+80,h=f[3]*2+60;s.width=w;s.height=h;const x=s.getContext('2d'),R=rng(i*7+3);
  for(let k=0;k<9;k++){const a=R()*TAU,px=w/2+Math.cos(a)*f[2]*.45*R(),py=h/2+Math.sin(a)*f[3]*.4*R(),r=f[2]*(.4+R()*.25),g=x.createRadialGradient(px,py,r*.1,px,py,r);
    g.addColorStop(0,'rgba(176,196,214,.4)');g.addColorStop(.6,'rgba(186,204,220,.22)');g.addColorStop(1,'rgba(190,206,222,0)');x.fillStyle=g;x.save();x.translate(px,py);x.scale(1,f[3]/f[2]*1.2);x.beginPath();x.arc(0,0,r,0,TAU);x.restore();x.fill()}
  FOGSPR.set(key,s);return s}}
