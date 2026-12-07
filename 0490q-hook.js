/* ================= the Harpoon post: hauling a flyer down =================
   A harpoon (or a net) hauls a flyer down onto the road for a few seconds (e.pin): while down it is a walker in every way (e.def is a walker's copy of
   its table, gdef), so walls hold it, kegs and cracks reach it, and soldiers fight it; then the line is cut and it takes off again. A big flyer (two
   lives or more, the Ash wyvern) comes down for 60% as long, a flying boss 40%. The Fowler's Mortar (0490v-forms.js) uses the haul; the tower itself
   (TOWERS.hook) is not built. Its art is 0490s-hookart.js (HOOK_ART, SHOT_ART.harpoon). */
TOWERS.hook={names:['Harpoon post','Chain windlass','Dragon hook'],dnames:['Gibbet hook','Gut windlass','Wyrm hook'],role:'Hauls flyers down to the road',
  desc:'A tall post with a whaler\'s harpoon gun on a swivel and a crew at the winch. It only shoots at flyers: a harpoon that strikes hauls the flyer down onto the road for a few seconds, where your walls can hold it and kegs and cracks can reach it. It cannot aim at anything on foot.',
  ddesc:'A gibbet with a bone harpoon on a swivel and the hanged at the winch. It only shoots at flyers: a harpoon that strikes hauls the flyer down onto the road for a few seconds, where your walls can hold it and everything on the ground can reach it. It cannot aim at anything on foot.',
  up:['','An iron gun and a chain on a great windlass: harder, farther, and it holds them down longer.','A great barbed hook on a crane. A flyer it drags down is torn: it takes 30% more from everything until it flies again.'],
  cost:[85,115,195],hp:[300,400,540],armor:[0,.1,.15],block:[1,1,1],range:[230,250,275],dmg:[40,62,110],rate:[2.1,1.9,1.8],pin:[2.5,3,4],tear:[0,0,.3],net:[0,0,0],top:[84,98,112]};
TOWERS.hook.alt={name:'Net loft',dname:'Shroud loft',up:'The crane gives way to a loft with a net mortar. Every 2.4 seconds it throws a weighted net over the thickest knot of flyers in reach: every flyer within 70 is caught, takes 48 and is hauled down for 3 seconds.',
  dup:'The crane gives way to a loft of shrouds and a mortar of bone. Every 2.4 seconds it throws a weighted shroud over the thickest knot of flyers in reach: every flyer within 70 is caught, takes 48 and is dragged down for 3 seconds.',
  dmg:48,rate:2.4,range:260,pin:3,tear:0,net:70,hp:540,armor:.15};
/* its picture is 0490s-hookart.js; the Roost's stands in if that part is missing */
if(!TOWER_ART.hook)TOWER_ART.hook=(c,l,st)=>TOWER_ART.roost(c,Math.min(l,2),st);
/* texts that say what reaches flyers */
TOWERS.roost.desc='Fast, far-reaching arrows, at flyers too. Thin walls.';TOWERS.roost.ddesc='The archer never left his post. Fast, far-reaching bone arrows, at flyers too. Thin walls.';
ENEMIES.bat.trait='Flies over your towers: walls cannot hold it. Arrows, bolts, hexes and harpoons reach it.';ENEMIES.drake.trait='Flies, and breathes fire on the towers it passes over. Arrows, bolts, hexes and harpoons reach it.';
if(typeof ZENEMIES!=='undefined'){if(ZENEMIES.bat)ZENEMIES.bat.trait='Bone and a little skin. Flies over your towers: walls cannot hold it. Arrows, bolts, hexes and harpoons reach it.';if(ZENEMIES.drake)ZENEMIES.drake.trait='Flies, and breathes grave-fire on the towers it passes over. Arrows, bolts, hexes and harpoons reach it. It never gets up.'}
DWORDS.push(['Harpoon post','Gibbet hook'],['Chain windlass','Gut windlass'],['Dragon hook','Wyrm hook'],['Net loft','Shroud loft']);
/* the Harpoon post is not in the build menu or the Almanac (its haul is the Fowler's Mortar's, 0490v-forms.js);
   TOWERS.hook stays so a battle saved with one standing still plays */
const buildList=()=>ORDER.slice();
const HOOK={lift:46,haul:.35,big:.85,boss:.4,slow:.5,cut:1.35};
/* where the harpoon leaves the gun (0490s-hookart.js may give its own) */
const hookMouth=(t,o)=>{const l=t.lvl,B=l>=3&&t.br==='b',top=t.def.top[l-1];if(typeof hookMouthArt==='function')return hookMouthArt(l,B,t.aim,o);o=o||{};o.x=Math.cos(t.aim)*18;o.y=-top+14+Math.sin(t.aim)*18;return o};

/* ---------- a flyer brought down: a walker's copy of its table (shared by kind, plain data so the muster roll keeps it) ---------- */
const GDEF={};
function gdef(e){const D=EDEF(e.type),k=(G.dead?'z':'')+e.type;let g=GDEF[k];if(!g||g.src!==D.name){g=GDEF[k]=Object.assign({},D,{fly:false,abil:null,breath:0,dmg:D.dmg||6,rate:D.rate>3||!D.rate?1.4:D.rate,toll:0,src:D.name})}return g}
const pinned=e=>!!(e&&e.pin&&!e.dead);
function pinFlyer(e,secs,src,kind,tear){if(!e||e.dead||e.under||e.thru)return false;const D0=EDEF(e.type);if(!D0.fly&&!e.pin)return false;
  const k=D0.boss?HOOK.boss:D0.lives>=2?HOOK.big:1,T=secs*k;
  if(e.pin){e.pin.T=Math.max(e.pin.T,T);e.pin.max=Math.max(e.pin.max,e.pin.T);if(src)e.pin.tw=src;if(tear)e.pin.tear=Math.max(e.pin.tear||0,tear);return true}
  e.pin={T,max:T,tw:src||null,kind:kind||'hook',tear:tear||0,lift:HOOK.lift,t:0,ox:e.off||0};e.def=gdef(e);e.state='walk';e.tower=null;e.slot=-1;
  e.slowT=Math.max(e.slowT,T);e.slowF=Math.max(e.slowF||0,HOOK.slow);e.stunT=Math.max(e.stunT,.25);
  for(let i=0;i<6;i++)part(e.x+rand(-8,8),e.y-rand(10,40),rand(-40,40),rand(-30,20),rand(.3,.5),rand(2,4),G.dead?'#c9b8a0':'#e8e2d4','dot');
  if(!G.told.pin&&!G.demo&&!G.sandbox){G.told.pin=1;text('Hauled down',e.x,e.y-58,'#ffe08a',17)}
  return true}
/* the line is cut: it flies again (let go of any tower or soldier holding it) */
function unpin(e){const p=e.pin;if(!p)return;e.pin=null;if(e.tower){if(e.slot>=0&&e.tower.slots)e.tower.slots[e.slot]=null;e.tower=null;e.slot=-1;e.anchor=null}e.state='walk';e.def=EDEF(e.type);e.ex*=.3;e.ey*=.3;
  if(!e.dead)for(let i=0;i<5;i++)part(e.x+rand(-10,10),e.y-rand(4,16),rand(-30,30),rand(-60,-20),rand(.3,.6),rand(3,5),'rgba(160,150,140,.5)','smoke')}
{const u0=updEnemy;updEnemy=function(e,dt){const p=e.pin;if(p&&!e.dead){
      if(e.def.fly)e.def=gdef(e);   /* a battle read back from the roll keeps the copy as plain data; this puts it right if not */
      p.t+=dt;p.T-=dt;p.lift=Math.max(6+Math.sin(p.t*9)*2.5,HOOK.lift*(1-p.t/HOOK.haul));if(p.tw&&(p.tw.dead||d2(p.tw.x,p.tw.y,e.x,e.y)>Math.pow(reach(p.tw)*HOOK.cut,2)))p.tw=null;
      if(p.T<=0){unpin(e)}}
    return u0(e,dt)};}
{const h0=hordeTick;hordeTick=function(e,dt){if(e.pin)return;return h0(e,dt)};}
/* torn wings: everything hits a flyer the Dragon hook brought down harder */
{const h0=hurt;hurt=function(e,amt,kind,q,how){if(e&&e.pin&&e.pin.tear&&amt>0)amt*=1+e.pin.tear;return h0.call(this,e,amt,kind,q,how)};}
/* it dies on the ground: the copy goes back to its own table first, so the death module draws it as it is */
{const k0=kill;kill=function(e,reward){if(e&&e.pin){e.pin=null;e.def=EDEF(e.type)}return k0.apply(this,arguments)};}
{const l0=leak;leak=function(e){if(e&&e.pin){e.pin=null;e.def=EDEF(e.type)}return l0.apply(this,arguments)};}

/* ---------- the tower's turn ---------- */
function hookTick(t,dt,l,B,top){const q=t.q;q.load=Math.min(1,(q.load==null?1:q.load)+dt/TS(t,'rate'));q.pull=Math.max(0,(q.pull||0)-dt*1.6);
  let hauling=false;for(const e of G.enemies)if(e.pin&&e.pin.tw===t&&!e.dead){hauling=true;break}if(hauling){q.pull=Math.min(1,q.pull+dt*4);q.crank=(q.crank||0)+dt*5}
  const R=reach(t),net=TS(t,'net');let tg=null;
  if(net){/* the thickest knot of flyers in reach */let bn=0;for(const e of G.enemies){if(e.dead||e.pre||e.thru||!e.def.fly||d2(e.x,e.y,t.x,t.y)>R*R)continue;let n=0;for(const o of G.enemies)if(!o.dead&&o.def.fly&&d2(o.x,o.y,e.x,e.y)<net*net)n++;if(n>bn){bn=n;tg=e}}}
  else tg=findTarget(t.x,t.y,R,true,false,0,null,t);
  if(tg){const m=hookMouth(t,TMP2);const oy=t.y+m.y;t.aim=lerp(t.aim,Math.atan2(aimY(tg)-oy,tg.x-t.x),Math.min(1,dt*10));
    if(t.cd<=0){t.cd=TS(t,'rate');t.fire=1;q.load=0;SFX.shot('hook',t.x);const mm=hookMouth(t,TMP2),x0=t.x+mm.x,y0=t.y+mm.y,ry=rally(t.x,t.y),dmg=TS(t,'dmg')*ry,d=Math.hypot(tg.x-x0,aimY(tg)-y0);
      if(net)G.projs.push({k:'hnet',x0,y0,x1:tg.x,y1:aimY(tg),tgt:tg,dmg,r:net,pin:TS(t,'pin'),tw:t,t:0,dur:clamp(d/520,.18,.6),h:22,x:x0,y:y0,px:x0,py:y0});
      else G.projs.push({k:'harp',x0,y0,x1:tg.x,y1:aimY(tg),tgt:tg,dmg,pin:TS(t,'pin'),tear:TS(t,'tear'),tw:t,t:0,dur:clamp(d/640,.12,.5),h:8,x:x0,y:y0,px:x0,py:y0})}}
  else t.aim=lerp(t.aim,-1.35+Math.sin(G.time*.5+t.ph)*.35,Math.min(1,dt*2))}
TWIN_TICK.hook=hookTick;
const TMP2={x:0,y:0};
/* the shots: a harpoon flies to its flyer and strikes; a net opens over the spot and falls on every flyer under it */
{const p0=updProj;updProj=function(p,dt){if(p.k!=='harp'&&p.k!=='hnet')return p0(p,dt);
    p.t+=dt;if(p.t<0)return true;if(p.tgt&&!p.tgt.dead){p.x1=p.tgt.x;p.y1=aimY(p.tgt)}const u=Math.min(1,p.t/p.dur);p.px=p.x;p.py=p.y;p.x=lerp(p.x0,p.x1,u);p.y=lerp(p.y0,p.y1,u)-Math.sin(u*Math.PI)*p.h;
    if(u<1)return true;
    if(p.k==='harp'){const e=p.tgt;if(e&&!e.dead&&(e.def.fly||e.pin)){hurt(e,p.dmg,'phys');if(!e.dead)pinFlyer(e,p.pin,p.tw&&!p.tw.dead?p.tw:null,'hook',p.tear);part(e.x,aimY(e),rand(-30,30),rand(-50,-10),.25,3.5,'#fff','star');SFX.play('ehit',e.x,{rate:.7})}}
    else{fx({k:'hnet',x:p.x1,y:p.y1,r:p.r,life:.45});for(const e of G.enemies){if(e.dead||e.pre||e.thru||!(e.def.fly||e.pin))continue;if(d2(e.x,aimY(e),p.x1,p.y1)<p.r*p.r){hurt(e,p.dmg,'phys');if(!e.dead)pinFlyer(e,p.pin,null,'net',0)}}SFX.play('ehit',p.x1,{rate:.6})}
    return false};}
{const s0=SFX.shot;SFX.shot=(type,x)=>{if(type==='hook'){if(!SND.play('shot_hide',x,{rate:.62,vol:1.05}))SFX.thump&&SFX.thump();return}return s0(type,x)};}

/* ---------- drawing: the shots, the lines, the nets, a flyer held down (after the flyers, before the other shots: drawHawks's place in render) ---------- */
function hookDraw(c){const D=G.dead;
  for(const e of G.enemies){const p=e.pin;if(!p||e.dead)continue;const tw=p.tw;
    if(tw&&!tw.dead&&p.kind==='hook'){const m=hookMouth(tw,TMP2),x0=tw.x+m.x,y0=tw.y+m.y,x1=e.x,y1=e.y-p.lift,k=clamp(p.t/HOOK.haul,0,1);
      if(typeof HOOK_ART!=='undefined'&&HOOK_ART.line)HOOK_ART.line(c,x0,y0,x1,y1,k,G.time,D,tw.lvl);else{c.strokeStyle=D?'#8a7a5a':'#2a2016';c.lineWidth=2;c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo((x0+x1)/2,Math.max(y0,y1)+30*(1-k),x1,y1);c.stroke()}}}
  for(const p of G.projs){if(p.t<0)continue;
    if(p.k==='harp'){const a=Math.atan2(p.y-p.py,p.x-p.px);if(p.tw&&!p.tw.dead){const m=hookMouth(p.tw,TMP2),x0=p.tw.x+m.x,y0=p.tw.y+m.y;if(typeof HOOK_ART!=='undefined'&&HOOK_ART.line)HOOK_ART.line(c,x0,y0,p.x,p.y,0,G.time,D,p.tw.lvl);else{c.strokeStyle=D?'#8a7a5a':'#2a2016';c.lineWidth=1.6;c.beginPath();c.moveTo(x0,y0);c.lineTo(p.x,p.y);c.stroke()}}
      c.save();c.translate(p.x,p.y);c.rotate(a);if(SHOT_ART.harpoon)SHOT_ART.harpoon(c,p,D);else{line(c,-26,0,0,0,OUT,4);line(c,-26,0,0,0,'#c9cfd8',2.2);poly(c,[0,0,-9,-5,-6,0,-9,5]);fs(c,'#dfe5ee',OUT,1.2)}c.restore()}
    else if(p.k==='hnet'){const u=clamp(p.t/p.dur,0,1);if(typeof HOOK_ART!=='undefined'&&HOOK_ART.net)HOOK_ART.net(c,p.x,p.y,p.r,u,G.time,D);else{c.strokeStyle=D?'rgba(220,210,190,.8)':'rgba(240,232,210,.85)';c.lineWidth=1.5;const r=8+p.r*u*.8;ell(c,p.x,p.y,r,r*.6);c.stroke()}}}
  /* a net that has just landed spreads and falls away */
  for(const f of G.fx)if(f.k==='hnet'){const u=1-f.life/f.max;if(typeof HOOK_ART!=='undefined'&&HOOK_ART.net)HOOK_ART.net(c,f.x,f.y+u*18,f.r,1+u*.25,G.time,D,1-u);else{c.strokeStyle=`rgba(240,232,210,${.8*(1-u)})`;c.lineWidth=1.5;ell(c,f.x,f.y+u*18,f.r,f.r*.6);c.stroke()}}}
{const d0=drawHawks;drawHawks=function(c){d0(c);hookDraw(c)};}
/* a flyer held down is drawn where the line has hauled it (lift: from flying height down to a struggling hop above the road), with the harpoon or net */
{const r0=renderEnemy;renderEnemy=function(c,e){const p=e.pin;if(!p||e.dead)return r0(c,e);const y=e.y;e.y=y-p.lift;try{r0(c,e)}finally{e.y=y}
    if(typeof HOOK_ART!=='undefined'&&HOOK_ART.pinned)HOOK_ART.pinned(c,e.x,y-p.lift,e.def.r||10,G.time+e.t,G.dead,p.kind,p.tear>0);
    else if(p.kind==='net'){c.strokeStyle='rgba(240,232,210,.8)';c.lineWidth=1.2;for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(e.x+i*5,y-p.lift-22);c.lineTo(e.x+i*3,y-p.lift);c.stroke()}}}}

/* ---------- the build ring's button angles for five, six or more ---------- */
const ringAngles=n=>n<=5?[-90,-162,-18,126,54].slice(0,n):n===6?[-90,-150,-30,150,30,90]:Array.from({length:n},(_,i)=>-90+i*360/n);
