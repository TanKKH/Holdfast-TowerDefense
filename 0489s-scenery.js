/* ================= the roads' landscapes =================
   Each road gets a few big set pieces (SCENE_ART, from 0489r-sceneart.js). SCENES[road] lists [kind, x, y, scale, flip]: x, y is the middle of the
   piece's base on the field. A piece is painted into the ground picture after the roads, in order of its base; nothing else stands where it is drawn
   (decorBlock, and the small ground detail asks the same) and no road, build site or egg comes into it. What moves (sails, smoke, the marksman) is drawn
   every frame on the ground pass (kitGroundLive), only when in view.
   The Dunes' mesa has a marksman (EVENTS.dunes 'sniper'): now and then he aims (a red line to his mark for 1.6 s) and fires one heavy shot, mostly at the
   toughest enemy, one time in four at a tower (crew dazed 3 s, a little damage) or your hero. In the dead world he is a skeleton and his shot is red. */
var SCENE_ART=window.SCENE_ART||(window.SCENE_ART={});
const SCENES={
  vale:[['falls',823,130,1,0],['fields',1300,115,1,0],['windmill',1730,340,1,0],['bigoak',130,860,1,0]],
  fen:[['stones',1500,90,1,0],['ruin',1180,632,1,0],['willow',150,1012,1,0],['stilthut',1905,1062,1,1]],
  dunes:[['dune2',565,95,1,0],['arch',420,720,1,0],['mesa',1060,790,1,0],['butte',1660,780,1,0],['camp',2330,1050,1,0],['skeleton',1900,1330,1,1],['dune1',300,1380,1,0]],
  frost:[['peaks1',230,110,.85,0],['icefall',475,420,.8,0],['mammoth',600,830,1,0],['longhouse',1130,850,1,0],['crystals',1460,905,1,0]],
  ash:[['volcano',230,190,1,0],['lavafall',2150,180,1,0],['forge',2200,560,1,1],['shards',880,1300,1,0],['columns',1660,1332,1,0]]};
for(const k in SCENES)LV(k).scenes=SCENES[k];
/* the pieces of a road that exist (an artist's file may be missing a kind) */
const scenesOf=L=>(L&&L.scenes||[]).filter(q=>SCENE_ART[q[0]]);
/* where a piece is drawn: its box on the field */
function sceneBox(q){const A=SCENE_ART[q[0]],b=A.box,s=q[3]||1,f=q[4];return{x0:q[1]+(f?-b[2]:b[0])*s,x1:q[1]+(f?-b[0]:b[2])*s,y0:q[2]+b[1]*s,y1:q[2]+b[3]*s}}
/* nothing else is placed where a piece is drawn, from its top down to the bottom of its base (what stands below it is drawn in front, which is right) */
function sceneAt(L,x,y,m){m=m||0;for(const q of scenesOf(L)){const A=SCENE_ART[q[0]],s=q[3]||1,B=sceneBox(q),yb=q[2]+A.foot[1]*s;if(x>B.x0-m&&x<B.x1+m&&y>B.y0-m&&y<yb+m)return q}return null}
{const d0=decorBlock;decorBlock=(L,x,y,hw)=>d0(L,x,y,hw)||!!sceneAt(L,x,y,14+(hw||0))}

/* ---------- the pictures ---------- */
/* each piece's picture is cached at the step (SCN.STEPS) at or above the scale it is painted at, separately for the whole ground picture (pb) and the
   sharp patch round the view (pk), so a pinch that settles a little further in or out repaints nothing. Only pieces inside the painted area are drawn.
   PAD units round each box for a leaf or wisp that strays outside it. Cleared with the road */
const SCN={cache:new Map(),L:null,PAD:40,STEPS:[1,1.4,2,2.6]};
function scenePic(q,D,pk){const A=SCENE_ART[q[0]],key=q[0]+(D?'|d|':'|l|')+pk;let cv=SCN.cache.get(key);
  if(!cv){const P=SCN.PAD,b=[A.box[0]-P,A.box[1]-P,A.box[2]+P,A.box[3]+P],w=b[2]-b[0],h=b[3]-b[1];cv=document.createElement('canvas');cv.width=Math.max(1,Math.ceil(w*pk));cv.height=Math.max(1,Math.ceil(h*pk));const c=cv.getContext('2d');
    c.setTransform(pk,0,0,pk,-b[0]*pk,-b[1]*pk);const r0=REMAP,d0=DEAD;REMAP=null;DEAD=!!D;try{A.draw(c,!!D,rng(q[1]*7+q[2]))}catch(er){console.warn('scene',q[0],er&&er.message)}finally{REMAP=r0;DEAD=d0}SCN.cache.set(key,cv)}
  return cv}
/* painted into the ground after the roads (paintBackground's groundOver), in order of their bases */
function paintScenes(c,L,dz){if(SCN.L!==L){SCN.cache.clear();SCN.L=L}const qs=scenesOf(L).slice().sort((a,b)=>a[2]-b[2]),T=c.getTransform(),sc=Math.abs(T.a)||1,P=SCN.PAD,
    pk=SCN.STEPS.find(v=>v>=sc-.02)||2.6,fx0=-T.e/sc,fy0=-T.f/sc,fx1=fx0+c.canvas.width/sc,fy1=fy0+c.canvas.height/sc;
  for(const q of qs){const B=sceneBox(q);if(B.x1+P<fx0||B.x0-P>fx1||B.y1+P<fy0||B.y0-P>fy1)continue;
    const A=SCENE_ART[q[0]],b=[A.box[0]-P,A.box[1]-P,A.box[2]+P,A.box[3]+P],s=q[3]||1,cv=scenePic(q,dz,pk);c.save();c.translate(q[1],q[2]);c.scale(q[4]?-s:s,s);c.drawImage(cv,b[0],b[1],b[2]-b[0],b[3]-b[1]);c.restore()}}
{const g0=groundOver;groundOver=(c,L,dz)=>{g0(c,L,dz);if(L.scenes)paintScenes(c,L,dz)}}
/* what moves, every frame, when in view */
function scenesLive(c,t){const L=G.L;if(!L||!L.scenes)return;const Q=KIT.scq||(KIT.scq={});
  for(const q of scenesOf(L)){const A=SCENE_ART[q[0]];if(!A.live)continue;const B=sceneBox(q);if(B.x1<VB.x||B.x0>VB.x+VB.w||B.y1<VB.y||B.y0-230>VB.y+VB.h)continue;   /* smoke rises out of the box */
    const s=q[3]||1,st=Q[q[0]]||(Q[q[0]]={aim:Math.PI*.6,warn:0,fire:0});c.save();c.translate(q[1],q[2]);c.scale(q[4]?-s:s,s);try{A.live(c,t,DEAD,st)}catch(er){}c.restore()}}
{const g0=kitGroundLive;kitGroundLive=function(c,t){g0(c,t);scenesLive(c,t)}}

/* ---------- the marksman on the mesa ---------- */
const SNIPE={range:1250,every:[16,26]};
function mesaOf(L){return scenesOf(L).find(q=>q[0]==='mesa')}
/* his gun's muzzle on the field, for his aim now */
function snipeFrom(q,st){const A=SCENE_ART.mesa,s=q[3]||1,m=A.muzzle?A.muzzle(st):A.nest||[0,-250];return{x:q[1]+(q[4]?-m[0]:m[0])*s,y:q[2]+m[1]*s}}
/* his mark: the toughest of the horde in reach (not one inside the trees or under the ground), or one time in four (or when the horde is out of reach)
   one of your towers or your hero */
function snipePick(L){const q=mesaOf(L);if(!q)return null;const st=(KIT.scq||(KIT.scq={})).mesa||(KIT.scq.mesa={aim:Math.PI*.6,warn:0,fire:0}),o=snipeFrom(q,st),R2=SNIPE.range*SNIPE.range;
  const foes=G.enemies.filter(e=>!e.dead&&!e.pre&&!e.under&&!e.hid&&!e.out&&d2(e.x,e.y,o.x,o.y)<R2);
  const ours=G.towers.filter(t=>!t.dead&&t.buildT>=1&&t.type!=='gate'&&d2(t.x,t.y,o.x,o.y)<R2);for(const h of heroesLive())if(d2(h.x,h.y,o.x,o.y)<R2)ours.push(h);
  if(ours.length&&(!foes.length||rand()<.25))return{who:pick(ours),ours:true};
  if(!foes.length)return null;foes.sort((a,b)=>b.hp-a.hp);return{who:foes[Math.min(foes.length-1,(rand()*2)|0)],ours:false}}
function snipeWarn(q){const L=G.L,m=snipePick(L);KIT.snipe=m?{m,t:q.d.warn,T:q.d.warn}:null;if(m)SFX.click()}
function snipeFire(){const L=G.L,S=KIT.snipe;KIT.snipe=null;if(!S)return;const v=S.m.who,q=mesaOf(L);if(!q||v.dead||!markUp())return;const st=KIT.scq.mesa,o=snipeFrom(q,st);
  st.fire=1;st.warn=0;SFX.shot('crusher',o.x);SFX.thump();KIT.tracer={x0:o.x,y0:o.y,x1:v.x,y1:v.y-(v.def&&v.def.fly?46:16),life:.22};
  for(let i=0;i<6;i++)part(o.x+rand(-6,6),o.y+rand(-6,4),rand(-30,30),rand(-50,-10),rand(.6,1.2),rand(6,10),G.dead?'rgba(90,20,20,.55)':'rgba(230,225,215,.7)','smoke');
  kitTell('sniper',enemyPortrait('skirm',56),G.dead?'The dead marksman':'The marksman on the mesa','A hermit on the mesa takes a shot now and then at whatever he likes the look of: mostly the toughest of the horde, sometimes one of your towers or your hero. A red line shows where he aims.');
  if(S.m.ours){if(v.hero){hurtTower(v,v.maxHp*.15,null,'shot');if(!v.dead)v.stunT=Math.max(v.stunT||0,1)}else{hurtTower(v,v.maxHp*.08,null,'shot');v.dazeT=Math.max(v.dazeT||0,3)}
    text(G.dead?'Shot from the mesa':'A shot from the mesa',v.x,v.y-(v.def&&v.def.top?v.def.top[v.lvl-1||0]:40)-10,'#ff9b8c',16)}
  else{hurt(v,240*eggK()+v.maxHp*.06,'true',0,'blast');if(!v.dead)v.stunT=Math.max(v.stunT,v.def.boss?.3:.7);for(let i=0;i<8;i++)part(v.x+rand(-8,8),v.y-rand(6,26),rand(-60,60),rand(-80,-20),rand(.3,.6),rand(2,3.5),G.dead?'#ff5a4a':'#ffe9a8','dot')}}
EVENTS.dunes.push({id:'sniper',from:2,every:SNIPE.every,warn:1.6,any:true,ok:()=>!!mesaOf(G.L)&&markUp(),act(){snipeFire()}});
{const w0=kitWarn;kitWarn=function(q){w0(q);if(q.d.id==='sniper')snipeWarn(q)}}
/* his aim and his line, every frame */
function snipeTick(dt){const st=KIT.scq&&KIT.scq.mesa;if(!st)return;if(st.fire>0)st.fire=Math.max(0,st.fire-dt*1.6);const S=KIT.snipe;
  if(S){S.t-=dt;const v=S.m.who,q=mesaOf(G.L);if(v.dead||!q){KIT.snipe=null;st.warn=0;return}const o=snipeFrom(q,st),want=Math.atan2(v.y-16-o.y,(v.x-o.x)*(q[4]?-1:1));
    st.aim+=Math.atan2(Math.sin(want-st.aim),Math.cos(want-st.aim))*Math.min(1,dt*8);st.warn=clamp(1-S.t/S.T,0,1)}else if(st.warn>0)st.warn=Math.max(0,st.warn-dt*3);
  if(KIT.tracer){KIT.tracer.life-=dt;if(KIT.tracer.life<=0)KIT.tracer=null}}
{const u0=update;update=function(dt){u0(dt);if(G.L&&G.L.scenes&&!G.paused){snipeTick(dt);markTick(dt)}}}
function snipeTop(c,t){const S=KIT.snipe,q=G.L&&mesaOf(G.L);if(S&&q){const v=S.m.who,o=snipeFrom(q,KIT.scq.mesa),u=clamp(1-S.t/S.T,0,1);c.save();c.lineCap='round';
    c.strokeStyle=`rgba(${G.dead?'255,40,40':'255,70,50'},${.25+.55*u})`;c.lineWidth=1.2+u*1.6;c.setLineDash([10,8]);c.lineDashOffset=-t*60;c.beginPath();c.moveTo(o.x,o.y);c.lineTo(v.x,v.y-16);c.stroke();c.setLineDash([]);
    c.strokeStyle=`rgba(255,${G.dead?60:90},70,${.5+.5*u})`;c.lineWidth=2.2;const r=10+(1-u)*16;ell(c,v.x,v.y-16,r,r);c.stroke();line(c,v.x-r-4,v.y-16,v.x-r+5,v.y-16,c.strokeStyle,2);line(c,v.x+r-5,v.y-16,v.x+r+4,v.y-16,c.strokeStyle,2);c.restore()}
  const T=KIT.tracer;if(T){const a=T.life/.22;c.save();c.lineCap='round';c.strokeStyle=G.dead?`rgba(255,80,60,${a})`:`rgba(255,240,200,${a})`;c.lineWidth=3.5*a+1;c.beginPath();c.moveTo(T.x0,T.y0);c.lineTo(T.x1,T.y1);c.stroke();
    glow(c,T.x1,T.y1,30,G.dead?'255,60,40':'255,220,150',.8*a);glow(c,T.x0,T.y0,22,G.dead?'255,60,40':'255,210,120',.9*a);c.restore()}}
{const t0=kitTop;kitTop=function(c,t){t0(c,t);if(G.L&&G.L.scenes)snipeTop(c,t)}}
{const r0=kitReset;kitReset=function(){r0();KIT.scq={};KIT.snipe=null;KIT.tracer=null}}

/* ---------- the marksman can die ----------
   He also shoots in the sandbox, the title's battle and the benchmark (the event is marked any). Now and then a flyer passing within MARK.near of his nest
   leaves its road, dives at him and goes back (about half the time he shoots it first). Three claws and he is dead: in the living world he falls down the
   cliff and vultures come; in the dead world the flyers tear him apart. He is back at the start of the wave after next (in the sandbox after 45 s).
   His state is KIT.scq.mesa (the same object his picture reads): hp, down (seconds since he died), up (fading back in), dive, f (the way he faced). */
const MARK={life:3,near:460,every:[8,14],dive:2.1,back:2,sbBack:45};
function markSt(){const Q=KIT.scq||(KIT.scq={});return Q.mesa||(Q.mesa={aim:Math.PI*.6,warn:0,fire:0})}
/* a point of the mesa's own drawing, on the field */
function markAt(q,x,y){const s=q[3]||1;return{x:q[1]+(q[4]?-x:x)*s,y:q[2]+y*s}}
function markUp(){return markSt().down==null}
function markTick(dt){const L=G.L,q=L&&mesaOf(L);if(!q)return;const st=markSt();if(st.hp==null)st.hp=MARK.life;if(st.hurtT>0)st.hurtT-=dt;if(st.up>0)st.up=Math.max(0,st.up-dt);
  if(st.down!=null){const a=st.down;st.down+=dt;markAfter(q,st,a,st.down);if(G.sandbox||G.demo?st.down>MARK.sbBack:G.wave>=st.backW)markBack(q,st);return}
  /* his snap shot at a diving flyer */
  const S=KIT.snipe;if(S&&S.reflex&&S.t<=0)snipeFire();
  /* a flyer's dive: from its place over its road to his nest and back */
  const D=st.dive;if(D){D.t+=dt;const e=D.e;if(e.dead||e.out||e.thru){st.dive=null;return}const u=D.t/MARK.dive,k=u<.45?rd1_sm(u/.45):u<.58?1:1-rd1_sm((u-.58)/.42),o=markAt(q,36,-124);
    e.x=e.bx+(o.x-e.bx)*k;e.y=e.by+(o.y+46-e.by)*k;if(u<.5)e.face=o.x>e.bx?1:-1;if(!D.hit&&u>=.5){D.hit=true;markClaw(q,st,e)}if(u>=1)st.dive=null;return}
  if(G.over)return;st.swCd=(st.swCd==null?rand(3,6):st.swCd)-dt;if(st.swCd>0)return;st.swCd=rand(MARK.every[0],MARK.every[1]);
  const o=markAt(q,36,-115),R2=MARK.near*MARK.near,fl=G.enemies.filter(e=>!e.dead&&!e.pre&&!e.out&&!e.thru&&e.def.fly&&!e.def.boss&&!(e.stunT>0)&&d2(e.x,e.y-46,o.x,o.y)<R2);
  if(!fl.length){st.swCd=1;return}const e=pick(fl);st.dive={e,t:0,hit:false};
  kitTell('mdive',enemyPortrait(e.type,56),G.dead?'They hunt the dead marksman':'The flyers hunt the marksman','Flyers that pass near the mesa dive at the marksman. Three claws and he is dead; another takes his place two waves later.');
  if(!KIT.snipe&&rand()<.5){KIT.snipe={m:{who:e,ours:false},t:.75,T:.75,reflex:true};SFX.click()}}
function markClaw(q,st,e){const o=markAt(q,36,-120);st.hp--;st.hurtT=.45;SFX.squelch();
  for(let i=0;i<7;i++)part(o.x+rand(-5,5),o.y+rand(-5,5),rand(-60,60),rand(-80,-10),rand(.3,.6),rand(2,3.5),G.dead?pick(BLOOD):'#c8433a','dot');
  for(let i=0;i<4;i++)part(o.x+rand(-6,6),o.y+rand(-6,6),rand(-40,40),rand(-40,10),rand(.5,.9),rand(2.5,4),G.dead?'#2a1a20':'#4a3a30','dot');
  if(st.hp<=0)markDie(q,st);else text(st.hp===1?'The marksman is badly hurt':'The marksman is hurt',o.x,o.y-30,'#ff9b8c',15)}
function markDie(q,st){if(st.down!=null)return;const o=markAt(q,36,-118);st.f=rd1_pose(st).f;st.down=0;st.hp=0;st.dive=null;st.warn=0;st.fire=0;st.up=0;KIT.snipe=null;st.backW=G.wave+MARK.back;
  if(G.dead){SFX.scream();SFX.splat();G.shake=Math.max(G.shake,.25);Gore.spray(o.x,o.y-6,28,250);
    for(let i=0;i<12;i++)Gore.chunk(o.x+rand(-6,6),o.y+rand(-8,4),i%3?o.y+rand(8,16):o.y+rand(130,175),i%4?'gib':'bone',rand(2.4,4.2));
    text('The marksman is torn apart',o.x,o.y-36,'#ff5a4a',17)}
  else{if(!SND.play('hdie_man',o.x,{rate:.92}))SFX.scream();for(let i=0;i<6;i++)part(o.x+rand(-5,5),o.y,rand(-50,50),rand(-70,-10),rand(.3,.6),rand(2,3),'#c8433a','dot');text('The marksman falls',o.x,o.y-36,'#ffcf8a',17)}}
/* what happens after, on the field: the body landing, the blood pumping, the skull striking the foot of the cliff */
const MK_LAND=1.05,MK_SKULL=1.1;
function markAfter(q,st,a,b){const at=t=>a<t&&b>=t,lf=st.f||1,f=(q[4]?-1:1)*lf;
  if(!G.dead){if(at(MK_LAND)){const o=markAt(q,36+lf*31,34);SFX.thump();G.shake=Math.max(G.shake,.08);for(let i=0;i<10;i++)part(o.x+rand(-14,14),o.y+rand(-4,4),rand(-50,50),rand(-40,-8),rand(.6,1.1),rand(6,11),'rgba(214,170,110,.6)','smoke')}return}
  const n=markAt(q,36+lf*11.6,-126);if(b<3&&Math.floor(a/.32)!==Math.floor(b/.32)){const v=1-b/3;for(let i=0;i<Math.round(3+5*v);i++)part(n.x+rand(-2,2),n.y,rand(-30,30)+f*25,rand(-150,-60)*v,rand(.4,.7),rand(2,3.5),pick(BLOOD),'dot')}
  if(at(MK_SKULL)){const o=markAt(q,36-lf*42,38);SFX.thump();Gore.splat(o.x,o.y+2,7)}
  if(at(.6)){const o=markAt(q,36,-104);for(let i=0;i<3;i++)Gore.splat(o.x+rand(-12,12),o.y+rand(-2,6),rand(4,8))}}
function markBack(q,st){st.rem=st.down;st.down=null;st.hp=MARK.life;st.up=1.6;st.dive=null;const o=markAt(q,36,-118);SFX.click();
  text(G.dead?'His bones crawl back together':'Another hermit climbs the mesa',o.x,o.y-36,G.dead?'#ff9b8c':'#ffe9a8',16)}

/* ---------- his remains, drawn in the mesa's own space (the live pass) ---------- */
{const A=SCENE_ART.mesa;A.live=function(c,t,D,q){q=q||{};D=!!D;rd1_mflag(c,t,D);
  if(q.down!=null){markRemains(c,t,D,q,q.down,1);return}
  if(q.up>0){const k=q.up/1.6;if(q.rem!=null)markRemains(c,t,D,q,q.rem,k);c.save();c.globalAlpha*=1-k;c.translate(0,k*10);rd1_marksman(c,t,D,q);c.restore();return}
  if(q.hurtT>0){c.save();c.translate(Math.sin(t*90)*q.hurtT*4,0);rd1_marksman(c,t,D,q);c.restore();return}
  rd1_marksman(c,t,D,q)}}
/* the blood down the face of the mesa: [x from the nest, length, width] */
const MK_RUN=[[-12,44,3.4],[-5,104,2.2],[1,62,3],[7,128,1.8],[13,36,3.2],[17,78,2.4]];
const MK_COL={live:{coat:'#46507a',coatD:'#323a5c',wrap:'#efe5c8',skin:'#b5784e',sash:'#b8433a',wood:'#8a5030',iron:'#3c3a44'},
  dead:{coat:'#2e262c',coatD:'#1a1418',wrap:'#4a3f3a',skin:'#e6dfc8',sash:'#6e0a0e',wood:'#d8cfb6',iron:'#6a6470'}};
/* a thrown thing from (x0,y0) with (vx,vy): falls, lands at ground y gy with a bounce or two and a short roll; where it is u s on, and whether it lies still */
function mkArc(u,x0,y0,vx,vy,gy,g){g=g||700;let x=x0,y=y0,t=u,X=vx,Y=vy;const a=.5*g;for(let b=0;b<3;b++){const tl=(-Y+Math.sqrt(Math.max(0,Y*Y+4*a*(gy-y))))/(2*a);
    if(t<tl)return{x:x+X*t,y:y+Y*t+a*t*t,rest:false};x+=X*tl;y=gy;t-=tl;Y=-(Y+g*tl)*.32;X*=.55;if(Math.abs(Y)<30)break}
  const r=Math.min(t,.6);return{x:x+X*r*(1-r/1.2),y:gy,rest:t>.6}}
/* a body in his colours: legs, arms, the coat, and a head (or the neck where it was) */
function mkBody(c,x,y,ang,C,head,arms,tw){c.save();c.translate(x,y);c.rotate(ang);c.scale(rd1_MS,rd1_MS);c.lineJoin='round';c.lineCap='round';const w=tw||0;
  rd1_tube(c,[-2,7,-3,13,-5+w,19],C.coatD,3.4,2);rd1_tube(c,[2,7,3,13,4-w,19],C.coatD,3.4,2);
  if(arms){rd1_tube(c,[-4,-5,-9,-1+w*2,-12,3],C.coat,3,2);rd1_tube(c,[4,-5,8,-2-w*2,11,2],C.coat,3,2)}else rd1_tube(c,[4,-5,7,0,8,4+w],C.coat,3,2);
  ell(c,0,0,5.6,8.4);rd1_fo(c,C.coat,1.6);c.beginPath();c.moveTo(-5,2);c.lineTo(5,-1);rd1_s(c,C.sash,2.4);
  if(head){ell(c,0,-12,4.7,4.5);rd1_fo(c,C.wrap,1.5);c.beginPath();c.arc(1.6,-11.4,2.6,-1,1.6);rd1_f(c,C.skin)}
  else{ell(c,0,-8.6,3.2,2);rd1_fo(c,'#8a0e14',1.2);ell(c,-.6,-9,1.4,.8);rd1_f(c,'#e6dfc8')}
  c.restore()}
function mkGun(c,x,y,ang,C){c.save();c.translate(x,y);c.rotate(ang);c.scale(rd1_MS,rd1_MS);c.lineCap='round';c.beginPath();c.moveTo(-6,0);c.lineTo(18,0);rd1_s(c,OUT,4);rd1_s(c,C.iron,2);
  c.beginPath();c.moveTo(-15,1.5);c.lineTo(-4,-.6);c.lineTo(6,0);rd1_s(c,OUT,5);rd1_s(c,C.wood,3);c.restore()}
/* a carrion bird: flying (wings beating) or sitting on him, pecking */
function mkBird(c,x,y,t,D,i,perch){const col=D?'#141018':'#4a3426';c.save();c.translate(x,y);c.lineCap='round';c.lineJoin='round';
  if(perch){const b=Math.max(0,Math.sin(t*5+i))**6*3;ell(c,0,0,4,2.8);rd1_fo(c,col,1.2);ell(c,3.4,-2.4+b,2.1,2);rd1_fo(c,col,1.1);c.beginPath();c.moveTo(5.2,-2+b);c.lineTo(8,-.6+b*1.3);rd1_s(c,D?'#b8b09a':'#c9a04a',1.3);if(D)rd1_dots(c,[[4,-2.8+b,.7]],'#ff3b2f')}
  else{const fl=Math.sin(t*12+i*2);c.beginPath();c.moveTo(-9,-fl*5);c.quadraticCurveTo(-4,-3-fl*2,0,0);c.quadraticCurveTo(4,-3-fl*2,9,-fl*5);rd1_s(c,OUT,3.4);rd1_s(c,col,1.8);if(D)rd1_dots(c,[[0,-.6,.7]],'#ff3b2f')}
  c.restore()}
/* u: seconds since he died; al: how much of it still shows (1, less while he comes back) */
function markRemains(c,t,D,q,u,al){const N=SCENE_ART.mesa.nest,f=q.f||1,C=D?MK_COL.dead:MK_COL.live,R=rd1_sm;c.save();c.globalAlpha*=al;c.lineJoin='round';c.lineCap='round';
  if(!D){/* he reels back at his nest, then goes over the edge and down the cliff, the gun end over end ahead of him */
    if(u<.25){const k=u/.25;mkBody(c,N[0]-f*k*3,N[1]-8-k*3,-f*k*.5,C,true,true,k*3);mkGun(c,N[0]+f*(4+k*14),N[1]-10-k*30,f*(-.5-k*3),C)}
    else{const v=u-.25,p=mkArc(v,N[0]-f*3,N[1]-11,f*42,-80,34),lay=u>MK_LAND+.3,ang=v<.8?f*(-.5+v*10.35):f*1.5;
      const g=mkArc(v,N[0]+f*18,N[1]-40,f*70,-40,44);mkGun(c,g.x,g.y,g.rest?f*.18:f*(-3.5-v*9),C);
      if(lay){ell(c,p.x+f*2,p.y+4,16,3.5);c.fillStyle='rgba(120,20,20,.35)';c.fill()}
      mkBody(c,p.x,p.y-(lay?6:0),ang,C,true,true,lay?0:Math.sin(u*20)*2);
      /* the vultures that come to him */
      if(u>4)for(let i=0;i<2;i++){const a=t*(.9+i*.2)+i*3,r=34+i*10;mkBird(c,p.x+Math.cos(a)*r,p.y-70-i*16+Math.sin(a)*8,t,D,i,false)}
      if(u>9)mkBird(c,p.x-f*8,p.y-7,t,D,3,true)}
    c.restore();return}
  /* the dead world: torn apart. The pool under him, then the blood running down the face of the mesa */
  const pool=R(u/2.4);ell(c,N[0]+f*2,N[1]+4,6+pool*16,2+pool*4.5);c.fillStyle='rgba(90,6,10,.9)';c.fill();ell(c,N[0],N[1]+3,3+pool*8,1+pool*2);c.fillStyle='rgba(170,18,26,.55)';c.fill();
  for(let i=0;i<MK_RUN.length;i++){const S=MK_RUN[i],x0=N[0]+S[0],L=R((u-.4-i*.3)/(3+S[1]/60))*S[1],w0=S[2];if(L<=2)continue;const X=y=>x0+Math.sin(y*.11+i*1.7)*1.6+Math.sin(y*.37+i)*.5,ys=[];
    for(let y=0;y<=L;y+=5)ys.push(y);ys.push(L);c.beginPath();for(const y of ys)c.lineTo(X(y)-w0*(1-.55*y/L)/2,N[1]+6+y);for(let j=ys.length-1;j>=0;j--){const y=ys[j];c.lineTo(X(y)+w0*(1-.55*y/L)/2,N[1]+6+y)}c.closePath();c.fillStyle='#5a060a';c.fill();
    c.beginPath();for(const y of ys){if(y>L*.6)break;c.lineTo(X(y)-w0*.18,N[1]+6+y)}rd1_s(c,'rgba(190,24,34,.75)',Math.max(.6,w0*.28));
    const ey=N[1]+6+L+1+Math.max(0,Math.sin(t*2.2+i*1.3))*1.2;ell(c,X(L),ey,w0*.42,w0*.6);c.fillStyle='#6e0a10';c.fill()}
  /* the arm that went over the edge, lying at the foot */
  const arm=mkArc(u,N[0]+f*4,N[1]-12,f*55,-150,40);c.save();c.translate(arm.x,arm.y);c.rotate(arm.rest?f*.6:u*11);c.scale(rd1_MS,rd1_MS);c.beginPath();c.moveTo(-6,0);c.lineTo(5,0);rd1_s(c,OUT,3.6);rd1_s(c,'#e6dfc8',2);ell(c,-6.5,0,2.2,2.2);rd1_fo(c,'#8a0e14',1);c.restore();
  /* the skull: off over the edge, striking the foot of the cliff, rolling */
  const sk=mkArc(u,N[0],N[1]-16,-f*38,-230,38);c.save();c.translate(sk.x,sk.y);c.rotate(sk.rest?-f*.35:u*-f*12);drawSkull(c,0,0,.5);if(u<4){ell(c,0,5,2.6,1.4);c.fillStyle='rgba(140,10,16,.8)';c.fill()}c.restore();
  if(u>MK_SKULL){ell(c,sk.x+f*4,sk.y+5,7,2);c.fillStyle='rgba(110,8,12,.55)';c.fill()}
  /* the body over the sandbags, headless, twitching less and less; the gun dropped across the bags */
  mkGun(c,N[0]+f*12,N[1]+2,f*.12,C);const tw=Math.exp(-u*.3)*Math.max(0,Math.sin(u*4.3))**10;mkBody(c,N[0]+f,N[1]-4,f*(.95+tw*.25),C,false,false,tw*3);
  /* the neck pumps: arcs of blood, weaker and weaker */
  if(u<3.2){const v=1-u/3.2,ph=(u*3.1)%1,th=f*.95,nx=N[0]+f+Math.sin(th)*10.5*rd1_MS,ny=N[1]-4-Math.cos(th)*10.5*rd1_MS;
    for(let j=0;j<6;j++){const tt=(ph+j*.12)%1*.55,x=nx+f*(30*v+10)*tt,y=ny-(110*v+30)*tt+350*tt*tt;ell(c,x,y,1.6+v,1.6+v);c.fillStyle=j%2?'#a8121a':'#6e0a0e';c.fill()}}
  /* the crows: round and round, then down to him */
  if(u>1.4)for(let i=0;i<3;i++){if(u>5+i*2.5&&i<2){mkBird(c,N[0]+f*(i?-6:8),N[1]-12-i*2,t,D,i,true);continue}const a=t*(1.3+i*.25)+i*2.1,r=24+i*9;mkBird(c,N[0]+Math.cos(a)*r,N[1]-46-i*10+Math.sin(a)*7,t,D,i,false)}
  c.restore()}
