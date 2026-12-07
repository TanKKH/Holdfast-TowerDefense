/* ================= the hollowed world: sky, gore, and the moment it happens ================= */
let SBDEAD=false;   /* the sandbox picks its own world */
/* Save.data.dead: 0 the Hollowing has not happened, 1 it has, 2 the dawn has come too. After the dawn the player picks a world on the title screen (Save.data.world) */
const deadWorld=()=>{const d=Save.data;return !!d&&(d.dead===1||(d.dead===2&&d.world===1))};
/* everything outside the canvas that has to agree with DEAD: the page skin, the sounds, the music's speed, two lines of text */
function deadApply(v){v=!!v;DEAD=v;document.body.classList.toggle('dead',v);SFX.setDead(v);Music.setDead(v);
  $('ttlTag').textContent=v?'The road ends at your grave.':Save.data&&Save.data.dead===2?'The road holds.':'The road ends at your walls.';$('mapTitle').textContent=v?'The Dead Road':"The King's Road"}

/* red fog drifting across, and the edges of the world closing in. a = strength. Both are small pictures made once and stretched: building the gradients every frame costs more than the rest of the sky */
const DSKY={fog:document.createElement('canvas'),vig:document.createElement('canvas')};
{const f=DSKY.fog;f.width=128;f.height=64;let x=f.getContext('2d'),g=x.createRadialGradient(64,32,2,64,32,64);g.addColorStop(0,'rgba(120,20,26,.17)');g.addColorStop(1,'rgba(120,20,26,0)');x.fillStyle=g;x.fillRect(0,0,128,64);
  const v=DSKY.vig;v.width=W/4;v.height=H/4;x=v.getContext('2d');x.scale(.25,.25);g=x.createRadialGradient(W/2,H/2,H*.38,W/2,H/2,H*.98);g.addColorStop(0,'rgba(70,0,6,0)');g.addColorStop(1,'rgba(70,0,6,.5)');x.fillStyle=g;x.fillRect(0,0,W,H)}
/* r: the rectangle it covers (the view in a battle, VB; the stage on the map) */
function deadSky(c,t,a,r){r=r||VB;c.globalAlpha=a;
  if(!REDUCED)for(let i=0;i<6;i++){const ww=r.w+600,x=r.x-300+(((i*251+t*(9+i*2.5))%ww)+ww)%ww,y=r.y+70+(i*137)%Math.max(60,r.h-160);c.drawImage(DSKY.fog,x-260,y-130,520,260)}
  c.drawImage(DSKY.vig,r.x-20,r.y-20,r.w+40,r.h+40);c.globalAlpha=1}
/* ash coming down, and a few red embers going up */
function deadWeather(c,t,wx){c.fillStyle='rgba(200,195,200,.6)';for(const p of wx){const y=WY(p.y+t*34*p.s),x=WX(p.x+Math.sin(t*.7+p.ph)*30+t*10);ell(c,x,y,1.1+p.s*.9,.8+p.s*.6);c.fill()}
  for(let i=0;i<wx.length;i+=5){const p=wx[i],y=WY(-(p.y+t*26*p.s)),x=WX(p.x*1.3+Math.sin(t*1.1+p.ph)*24);glow(c,x,y,3+p.s*2,'255,60,40',.4+.35*Math.sin(t*4+p.ph))}}
/* the mountain with its door open (origin = foot, same box as the map's volcano) */
function deadVolcano(c,t){shadow(c,110,22,2);poly(c,[-112,0,-40,-118,-14,-128,18,-124,46,-112,116,0]);fs(c,'#1d161c',OUT,3);poly(c,[10,0,4,-126,46,-112,116,0]);c.fillStyle='rgba(0,0,0,.3)';c.fill();
  const pu=.5+.5*Math.sin(t*1.6),op=11+pu*3;glow(c,2,-70,90+pu*20,'255,30,30',.55+pu*.25);
  c.beginPath();c.moveTo(2,-128);c.quadraticCurveTo(2-op*1.7,-70,-4,-6);c.quadraticCurveTo(2+op*1.7,-70,2,-128);c.closePath();fs(c,'#0a0406',OUT,2.5);
  c.beginPath();c.moveTo(2,-120);c.quadraticCurveTo(2-op,-70,-2,-16);c.quadraticCurveTo(2+op,-70,2,-120);c.closePath();c.fillStyle='#c81e24';c.fill();
  c.beginPath();c.moveTo(2,-108);c.quadraticCurveTo(2-op*.45,-70,0,-30);c.quadraticCurveTo(2+op*.45,-70,2,-108);c.closePath();c.fillStyle='#ffb09a';c.fill();
  c.fillStyle='#0a0406';ell(c,1,-72+Math.sin(t*.7)*10,2.6,9);c.fill();
  c.fillStyle=BONE;for(let i=0;i<7;i++){const y=-112+i*15,w=op*(1-Math.abs(i-3)/4.2)*.92;for(const s of[-1,1]){poly(c,[1+s*w,y-3,1+s*w,y+3,1+s*(w-5),y]);c.fill()}}
  c.lineCap='round';c.lineJoin='round';c.strokeStyle='#8e0f14';c.lineWidth=4;c.beginPath();c.moveTo(-6,-8);c.lineTo(-22,6);c.moveTo(-40,-70);c.lineTo(-56,-30);c.lineTo(-50,-8);c.moveTo(40,-60);c.lineTo(52,-26);c.stroke();
  for(let i=0;i<4;i++){const g=-2.2+i*.42+Math.sin(t*1.3+i)*.15,l=40+i*6;c.beginPath();c.moveTo(2,-124);c.quadraticCurveTo(2+Math.cos(g)*l*.5,-140+Math.sin(g)*l*.4,2+Math.cos(g)*l,-124+Math.sin(g)*l);c.strokeStyle=OUT;c.lineWidth=5;c.stroke();c.strokeStyle='#4a0b10';c.lineWidth=2.6;c.stroke()}
  for(let i=0;i<6;i++){const ph=(t*.1+i/6)%1,x=2+Math.sin(i*2.1+ph*3)*10+ph*46,y=-132-ph*120,r=10+ph*26;c.fillStyle=`rgba(10,4,8,${.5*(1-ph)*Math.min(1,ph*7)})`;ell(c,x,y,r,r*.85);c.fill()}
  for(let i=0;i<9;i++){const ph=(t*.3+i*.137)%1,x=2+Math.sin(i*12.9)*12+(i%2?1:-1)*ph*ph*(26+i*5),y=-128-ph*78+ph*ph*96;glow(c,x,y,3.5,'255,50,40',1-ph)}}

/* ----- gore: everything that lands on the ground is painted into one layer that stays for the battle and slowly darkens out ----- */
const Gore={cv:document.createElement('canvas'),k:0,ageT:0,
  reset(){const k=Math.min(World.k||1,Math.sqrt(4e6/(FW*FH)));this.k=k;this.kw=World.k||1;this.cv.width=Math.round(FW*k);this.cv.height=Math.round(FH*k);this.ageT=0},
  ctx(){if(this.kw!==(World.k||1)||this.cv.width!==Math.round(FW*this.k))this.reset();const c=this.cv.getContext('2d');c.setTransform(this.k,0,0,this.k,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';return c},
  splat(x,y,r){const c=this.ctx();c.fillStyle=vpick(['rgba(110,8,12,.8)','rgba(140,12,18,.76)','rgba(74,6,10,.8)']);ell(c,x,y,r*vrand(.8,1.2),r*vrand(.34,.5));c.fill();
    c.fillStyle='rgba(176,22,28,.5)';ell(c,x+vrand(-r,r)*.2,y-r*.06,r*.5,r*.18);c.fill();
    for(let i=0,n=3+(vrand()*5|0);i<n;i++){const g=vrand(TAU),q=r*vrand(.9,2),s=vrand(1,1+r*.16);c.fillStyle='rgba(110,8,12,.75)';ell(c,x+Math.cos(g)*q,y+Math.sin(g)*q*.5,s,s*.6);c.fill()}
    if(vrand()<.5){const g=vrand(TAU),l=r*vrand(1.2,2.4);c.strokeStyle='rgba(110,8,12,.6)';c.lineWidth=vrand(1.5,3.5);c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(g)*l,y+Math.sin(g)*l*.5);c.stroke()}},
  /* the body stays where it fell */
  stamp(e){const f=ZOMBIE_ART[e.type];if(!f||e.def.fly)return;const c=this.ctx();this.splat(e.x,e.y+2,e.def.r*1.5);c.save();c.translate(e.x,e.y+3);c.rotate(e.face*vrand(1.25,1.8));c.scale(ES*.9,ES*.9);c.globalAlpha=.82;NOGLOW=true;try{f(c,vrand(TAU),0,e.t,e)}finally{NOGLOW=false}c.restore()},
  /* a particle reaching the ground */
  land(p){if(p.k==='gib')this.splat(p.x,p.gy,p.size*vrand(.8,1.4));else{const c=this.ctx();c.save();c.translate(p.x,p.gy);c.rotate(p.rot);c.strokeStyle='rgba(43,33,48,.8)';c.lineWidth=3;c.lineCap='round';c.beginPath();c.moveTo(-p.size,0);c.lineTo(p.size,0);c.stroke();c.strokeStyle=BONE2;c.lineWidth=1.6;c.stroke();c.restore()}},
  age(dt){this.ageT+=dt;if(this.ageT<2.5)return;this.ageT=0;const c=this.ctx();c.globalCompositeOperation='destination-out';c.fillStyle='rgba(0,0,0,.03)';c.fillRect(0,0,FW,FH);c.globalCompositeOperation='source-over'},
  chunk(x,y,gy,k,sz){if(G.parts.length>520)return;G.parts.push({x,y,vx:vrand(-120,120),vy:vrand(-250,-70),life:3,max:3,size:sz,col:vpick([MEAT,MEAT2,'#6e0a0e',ROT2]),k,rot:vrand(TAU),gy})},
  spray(x,y,n,v){for(let i=0;i<n;i++){const a=vrand(TAU),s=vrand(.3,1)*v;part(x,y,Math.cos(a)*s,Math.sin(a)*s*.7-v*.4,vrand(.3,.6),vrand(2.5,5),vpick(BLOOD),'dot')}},
  bleed(e){const y=aimY(e);this.spray(e.x,y,G.parts.length>220?1:2,90);if(vrand()<.22)this.splat(e.x+vrand(-9,9),e.y+vrand(-3,6),vrand(2.5,5.5))},
  kill(e,nobody){const D=e.def,y=aimY(e),big=D.boss?4:D.hp>300?2:1;this.spray(e.x,y,6+big*5,150+big*30);
    for(let i=0;i<3+big*3;i++)this.chunk(e.x+vrand(-6,6),y+vrand(-8,6),e.y+vrand(-6,10),'gib',vrand(2.4,3.4+big));
    for(let i=0;i<1+big*2;i++)this.chunk(e.x+vrand(-6,6),y+vrand(-8,6),e.y+vrand(-6,10),'bone',vrand(3,5));
    if(D.fly)this.splat(e.x+vrand(-10,10),e.y+vrand(-4,6),vrand(5,8));else if(!nobody)this.stamp(e);if(D.boss){SFX.splat();for(let i=0;i<6;i++)this.splat(e.x+vrand(-40,40),e.y+vrand(-18,18),vrand(8,16))}},
  /* whoever was inside */
  wreck(t){SFX.scream();SFX.splat();this.spray(t.x,t.y-24,18,230);for(let i=0;i<12;i++)this.chunk(t.x+vrand(-18,18),t.y-vrand(6,46),t.y+vrand(-8,14),i%3?'gib':'bone',vrand(3,5.5));for(let i=0;i<4;i++)this.splat(t.x+vrand(-30,30),t.y+vrand(-6,14),vrand(8,15))}
};

/* ----- the two crossings -----
   The Hollowing: the win screen on the last living road goes wrong, and the world turns dead while the player watches.
   The dawn: the win screen on the last dead road, after Gorrath falls, and the world turns back.
   G.rev holds the scene. The battle stays paused under it; Rev.tick (called from the frame loop) moves the scene and the particles.
   A front crosses the map, from the mountain side for the Hollowing and back from the castle side for the dawn. render switches DEAD per thing from rv.isDead: dead is always the side to the right of the front. */
const Rev={
  type(el,txt,cps,from){txt=LT(txt);let i=Lang.cur==='en'?from||0:from&&txt.startsWith(el.textContent)?el.textContent.length:0;const iv=setInterval(()=>{i++;el.textContent=txt.slice(0,i);if(i>=txt.length)clearInterval(iv)},1000/cps)},
  make(dawn,t0,dur){const L=G.L,bg2=document.createElement('canvas'),c2=bg2.getContext('2d'),d0=DEAD;bg2.width=World.bg.width;bg2.height=World.bg.height;c2.setTransform(World.pb,0,0,World.pb,World.ox*World.pb,0);DEAD=!dawn;paintBackground(c2,L,World.ox,true);DEAD=d0;
    for(const d of L.decor)d._rv=0;for(const t of G.towers)t._rv=0;UI.clearToasts();
    const v0=VB.x+40,v1=VB.x+VB.w-40,rv=G.rev={t:0,t0,dur,v0,v1,y0:VB.y+40,y1:VB.y+VB.h-40,x:dawn?v0-330:v1+260,ox:World.ox,bg2,dawn,dark:0,flash:0,done:false,actors:[],fly:[],spT:0,grT:0,q:[]};
    rv.fx=y=>rv.x+(y-(rv.y0+rv.y1)/2)*(dawn?-.3:.3)+Math.sin(y*.021+rv.t*2.2)*22+Math.sin(y*.057-rv.t*3.1)*9;rv.isDead=(x,y)=>rv.done?!dawn:x>rv.fx(y);
    rv.side=(c,right)=>{const e=right?FW+60+OX:-60-OX;c.beginPath();c.moveTo(rv.fx(-20),-20);for(let y=0;y<=FH+20;y+=20)c.lineTo(rv.fx(y),y);c.lineTo(e,FH+20);c.lineTo(e,-20);c.closePath()};
    rv.path=c=>rv.side(c,!dawn);rv.deadPath=c=>rv.side(c,true);rv.at=(t,fn)=>rv.q.push([t,fn]);return rv},
  start(A,B){const rv=this.make(false,8,5.2),at=rv.at,panel=$('endPanel'),scr=$('sEnd');
    Save.data.dead=1;Save.data.world=1;Save.data.dstory=false;Save.store();   /* from here the world is dead even if the page is closed mid-scene */
    A.onclick=B.onclick=()=>{rv.t=Math.max(rv.t,2.4)};   /* pressing a button on the win screen only makes it start sooner */
    if(REDUCED){at(2.4,()=>{Music.hold(true);panel.classList.add('bleed');$('endH').textContent='The road holds nothing';$('endP').textContent=Rev.line});at(5,()=>{scr.classList.add('rvgone');rv.x=-400;Rev.flip(rv)});at(5.6,()=>Rev.title());return}
    at(2.4,()=>{Music.hold(true);SFX.heart();panel.classList.add('bleed','jolt')});
    at(3.3,()=>{SFX.heart();Rev.type($('endH'),'The road holds nothing',11,14)});
    at(4.3,()=>{SFX.heart();$('endP').textContent='';Rev.type($('endP'),Rev.line,34)});
    at(5.3,()=>SFX.heart());at(6.2,()=>SFX.heart());
    at(6.9,()=>{SFX.heart();const s=$('endTally').firstElementChild;if(s)s.lastChild.textContent='of them are getting up'});
    at(8,()=>{SFX.sting();SFX.drone(6);G.shake=.9;scr.classList.add('rvgone')});
    at(9.6,()=>SFX.toll());at(11.6,()=>SFX.toll());
    at(13.3,()=>Rev.flip(rv));
    at(14.3,()=>Rev.title())},
  line:'They were never marching, Quartermaster. They were running. And you have just killed the last thing that stood between the road and what they ran from.',
  /* the same scene run backwards, in gold */
  dawn(A,B){const rv=this.make(true,8.6,5.6),at=rv.at,panel=$('endPanel'),scr=$('sEnd');
    Save.data.dead=2;Save.data.world=0;Save.data.dawn=false;Save.store();
    A.onclick=B.onclick=()=>{rv.t=Math.max(rv.t,2.4)};
    if(REDUCED){at(2.4,()=>{Music.hold(true);panel.classList.add('dawn');$('endP').textContent=Rev.line2});at(5.5,()=>{scr.classList.add('dwgone');rv.x=rv.v1+400;Rev.flip(rv)});at(6.2,()=>Rev.title());return}
    at(2.4,()=>{Music.hold(true);SFX.chime(0);panel.classList.add('dawn')});
    at(3.3,()=>{SFX.chime(1);Rev.type($('endH'),'The road holds. It is morning',12,14)});
    at(4.6,()=>{SFX.chime(2);$('endP').textContent='';Rev.type($('endP'),Rev.line2,34)});
    at(7.4,()=>{SFX.chime(3);const s=$('endTally').firstElementChild;if(s)s.lastChild.textContent='of them lie still'});
    at(8.6,()=>{SFX.dawn();scr.classList.add('dwgone');Rev.seed(rv)});
    at(10.4,()=>SFX.chime(4));at(12.2,()=>SFX.chime(2));
    at(14.2,()=>Rev.flip(rv));
    at(15.4,()=>Rev.title())},
  line2:'Listen. No groaning, no bell. Gorrath is walking back up the mountain, and the door is closing behind him. Look east, Quartermaster.',
  /* the last of the dead, standing in the road when the light arrives */
  seed(rv){const L=G.L;for(let n=0;n<60&&rv.actors.length<34;n++){const p=vpick(L.P),d=vrand(60,p.len-90),off=vrand(-13,13);pathAt(p,d,TMP);const x=TMP.x-TMP.ty*off,y=TMP.y+TMP.tx*off;if(rv.actors.some(a=>d2(a.x,a.y,x,y)<26*26))continue;
      const type=vpick(['gnaw','gnaw','gnaw','gnaw','skirm','brute','shield','shaman','sapper']);rv.actors.push({type,path:p,d,off,x,y,t:vrand(-.8,0),face:TMP.tx>=0?1:-1,walk:vrand(TAU),v:ENEMIES[type].spd*.3})}},
  /* the front has crossed: from here the battle itself belongs to the other world */
  flip(rv){rv.done=true;rv.bg2=null;rv.dark=0;rv.flash=1;
    if(rv.dawn){G.dead=false;deadApply(false);G.rule='day';World.setLevel(G.L,'day');Gore.reset();Night.reset();for(const p of G.plots)p.grave=null;rv.actors.length=0;G.shake=.4;Music.hold(false);SFX.win();return}
    G.dead=true;deadApply(true);World.setLevel(G.L,G.rule);Gore.reset();
    for(const p of G.L.P)for(let d=40;d<p.len;d+=vrand(50,110)){pathAt(p,d,TMP);Gore.splat(TMP.x+vrand(-18,18),TMP.y+vrand(-12,12),vrand(6,15))}
    G.shake=1;Music.hold(false);SFX.thunder();SFX.scream();SFX.toll()},
  title(){const rv=G.rev;$('sEnd').hidden=true;$('sEnd').classList.remove('rvgone','dwgone');$('endPanel').classList.remove('bleed','jolt','dawn');const s=$(rv&&rv.dawn?'sDawn':'sRev');s.hidden=true;void s.offsetWidth;s.hidden=false;if(!(rv&&rv.dawn))SFX.groan()},
  tick(dt){const rv=G.rev;if(!rv)return;rv.t+=dt;while(rv.q.length&&rv.q[0][0]<=rv.t)rv.q.shift()[1]();
    if(rv.t<rv.t0&&!rv.done)return;G.time+=dt;updFx(dt);if(G.shake>0)G.shake=Math.max(0,G.shake-dt*1.6);if(rv.flash>0)rv.flash=Math.max(0,rv.flash-dt*.9);
    const L=G.L,dw=rv.dawn;
    if(!rv.done){const u=clamp((rv.t-rv.t0)/rv.dur,0,1),s=u*u*(3-2*u);rv.x=dw?lerp(rv.v0-330,rv.v1+260,s):lerp(rv.v1+260,rv.v0-330,s);rv.dark=u;if(!dw)G.shake=Math.max(G.shake,.12);
      const hit=(x,y)=>rv.isDead(x,y)!==dw;   /* has the front reached this spot yet */
      for(const t of G.towers)if(!t._rv&&hit(t.x,t.y)){t._rv=1;const top=t.def.top[t.lvl-1];
        if(dw){SFX.chime(1+(t.x|0)%4);fx({k:'ring',x:t.x,y:t.y-4,r0:10,r1:74,life:.6,col:'255,230,150',lw:4});for(let i=0;i<14;i++)part(t.x+vrand(-24,24),t.y-vrand(0,top),vrand(-24,24),vrand(-90,-30),vrand(.6,1.2),vrand(3,5.5),vpick(['#ffe08a','#fff6d0','#ffd24d']),'star')}
        else{SFX.squelch();Gore.spray(t.x,t.y-top*.5,14,200);for(let i=0;i<10;i++)part(t.x+vrand(-26,26),t.y-vrand(0,top),vrand(-30,30),vrand(-60,-15),vrand(.6,1.2),vrand(8,15),'rgba(30,8,12,.7)','smoke')}}
      for(const d of L.decor)if(!d._rv&&hit(d.x,d.y)){d._rv=1;if(vrand()<.4){if(dw)part(d.x+vrand(-8,8),d.y-vrand(8,40),vrand(-14,14),vrand(-50,-20),vrand(.6,1.1),vrand(2.5,4.5),vpick(['#ffe08a','#d7f5a0','#fff6d0']),'star');else part(d.x,d.y-20,vrand(-14,14),vrand(-40,-14),vrand(.5,1),vrand(7,12),'rgba(30,8,12,.6)','smoke')}}}
    if(dw){
      /* they stand, they turn their heads, and the light takes them apart */
      for(let i=rv.actors.length-1;i>=0;i--){const a=rv.actors[i];a.t+=dt;if(a.t>1.2){a.d+=a.v*dt;a.walk+=a.v*dt*.2;pathAt(a.path,a.d,TMP);a.x=TMP.x-TMP.ty*a.off;a.y=TMP.y+TMP.tx*a.off}
        if(!rv.isDead(a.x,a.y)){rv.actors.splice(i,1);SFX.chime((a.x|0)%5);const h=ENEMIES[a.type].h;for(let j=0;j<12;j++)part(a.x+vrand(-9,9),a.y-vrand(0,h),vrand(-40,40),vrand(-110,-30),vrand(.5,1.1),vrand(2.5,5),vpick(['#ffe08a','#fff6d0','#ffd24d','#ffffff']),'star');
          for(let j=0;j<3;j++)part(a.x+vrand(-6,6),a.y-vrand(2,12),vrand(-16,16),vrand(-30,-10),vrand(.5,.9),vrand(6,10),'rgba(255,236,190,.5)','smoke')}}
      if(rv.t>9.6&&!rv.done&&rv.fly.length<7&&vrand()<dt*1.3)rv.fly.push({x:-vrand(30,200),y:vrand(90,460),v:vrand(90,140),t:vrand(9)});
      for(let i=rv.fly.length-1;i>=0;i--){const f=rv.fly[i];f.x+=f.v*dt;f.t+=dt;if(f.x>rv.v1+80)rv.fly.splice(i,1)}
      return}
    /* they come up out of the road behind the front, and start walking the way the road goes */
    rv.spT-=dt;if(rv.spT<=0&&rv.actors.length<46&&(!rv.done||rv.t<16)){rv.spT=rv.done?.5:.12;for(let n=0;n<8;n++){const p=vpick(L.P),d=vrand(50,p.len-90),off=vrand(-13,13);pathAt(p,d,TMP);const x=TMP.x-TMP.ty*off,y=TMP.y+TMP.tx*off;if(!rv.isDead(x,y)||(!rv.done&&x>rv.fx(y)+230)||rv.actors.some(a=>d2(a.x,a.y,x,y)<26*26))continue;
        const type=vpick(['gnaw','gnaw','gnaw','gnaw','skirm','brute','shield','shaman','sapper']);rv.actors.push({type,path:p,d,off,x,y,t:0,face:TMP.tx>=0?1:-1,walk:vrand(TAU),v:ENEMIES[type].spd*.55});SFX.rise();
        for(let i=0;i<7;i++)part(x+vrand(-10,10),y+vrand(-4,4),vrand(-60,60),vrand(-150,-50),vrand(.4,.8),vrand(3,6),vpick(['#2b2228','#3a2c22','#5a0c10']),'chunk');break}}
    for(let i=rv.actors.length-1;i>=0;i--){const a=rv.actors[i];a.t+=dt;if(a.t>1.2){a.d+=a.v*dt;a.walk+=a.v*dt*.2;pathAt(a.path,a.d,TMP);a.x=TMP.x-TMP.ty*a.off;a.y=TMP.y+TMP.tx*a.off;if(Math.abs(TMP.tx)>.18)a.face=TMP.tx>0?1:-1;if(a.d>=a.path.len-8)rv.actors.splice(i,1)}}
    if(rv.t>9.4&&rv.fly.length<8&&vrand()<dt*1.6)rv.fly.push({x:rv.v1-40+vrand(30,200),y:rv.y0+vrand(80,430),v:vrand(80,130),t:vrand(9)});
    for(let i=rv.fly.length-1;i>=0;i--){const f=rv.fly[i];f.x-=f.v*dt;f.t+=dt;if(f.x<-60)rv.fly.splice(i,1)}
    rv.grT-=dt;if(rv.actors.length&&rv.grT<=0){rv.grT=vrand(.45,1.1);SFX.groan()}},
  /* one of the risen: clawing up for a second, then shambling */
  actor(c,a){if(a.t<0)return;const D=ENEMIES[a.type],u=Math.min(1,a.t/1.2),d0=DEAD;DEAD=true;c.save();c.translate(a.x,a.y);
    if(u<1){c.fillStyle='#231c22';ell(c,0,2,D.r+7,(D.r+7)*.42);c.fill();c.beginPath();c.rect(-60,-140,120,141);c.clip();c.translate(0,(1-ease.out(u))*D.h*1.1);c.rotate((1-u)*.45*a.face)}else{c.fillStyle='rgba(20,20,45,.24)';ell(c,0,1,D.r,D.r*.42);c.fill()}
    c.scale(a.face*ES,ES);ZOMBIE_ART[a.type](c,u<1?0:a.walk,u<1?.5:0,G.time+a.walk,a);c.restore();DEAD=d0},
  /* over the battlefield, under the sky: the edge of the front, and what flies in behind it */
  over(c,t){const rv=G.rev,dw=rv.dawn;
    if(dw){c.strokeStyle='rgba(60,50,40,.75)';c.lineWidth=1.8;c.lineCap='round';for(const f of rv.fly)for(let i=0;i<3;i++){const x=f.x-Math.abs(i-1)*15,y=f.y+(i-1)*9+Math.sin(f.t*.8)*10,fl=Math.sin(f.t*9+i*1.3)*3.4;c.beginPath();c.moveTo(x-6.5,y-fl);c.quadraticCurveTo(x-2.5,y-1.5,x,y);c.quadraticCurveTo(x+2.5,y-1.5,x+6.5,y-fl);c.stroke()}}
    else for(const f of rv.fly){c.save();c.translate(f.x,f.y+Math.sin(f.t*3)*5);c.scale(-ES,ES);ZOMBIE_ART.bat(c,0,0,f.t);c.restore()}
    if(rv.done||rv.t<rv.t0)return;c.save();c.lineCap='round';c.lineJoin='round';c.beginPath();for(let y=rv.y0-60;y<=rv.y1+60;y+=20){const x=rv.fx(y);y<rv.y0-40?c.moveTo(x,y):c.lineTo(x,y)}
    if(dw){c.strokeStyle='rgba(255,214,130,.16)';c.lineWidth=90;c.stroke();c.strokeStyle='rgba(255,230,160,.42)';c.lineWidth=26;c.stroke();c.strokeStyle='rgba(255,255,240,.95)';c.lineWidth=3;c.stroke()}
    else{c.strokeStyle='rgba(200,10,20,.22)';c.lineWidth=46;c.stroke();c.strokeStyle='rgba(255,40,40,.5)';c.lineWidth=14;c.stroke();c.strokeStyle='rgba(255,200,190,.9)';c.lineWidth=2.6;c.stroke()}c.restore();
    for(let i=0;i<10;i++){const y=rv.y0+(i*83+t*140)%(rv.y1-rv.y0),x=rv.fx(y);glow(c,x+vrand(-10,10),y,10+vrand(8),dw?'255,236,170':'255,60,40',.8)}},
  /* the Hollowing brings the dark in on its side of the front; the dawn brings the light in on its own. Then one flash when it is done */
  sky(c,t){const rv=G.rev,dw=rv.dawn;
    if(!rv.done&&rv.t>=rv.t0){c.save();rv.path(c);c.clip();
      if(dw){c.fillStyle='rgba(255,224,150,.1)';c.fillRect(VB.x,VB.y,VB.w,VB.h);if(!REDUCED){c.globalCompositeOperation='lighter';const sx=VB.x-40,sy=VB.y+VB.h*.3;for(let i=0;i<6;i++){const g=-.5+i*.2+Math.sin(t*.3+i)*.04,l=1500;c.beginPath();c.moveTo(sx,sy);c.lineTo(sx+Math.cos(g-.05)*l,sy+Math.sin(g-.05)*l);c.lineTo(sx+Math.cos(g+.05)*l,sy+Math.sin(g+.05)*l);c.closePath();c.fillStyle='rgba(255,226,150,.05)';c.fill()}}}
      else{c.fillStyle='rgba(20,3,8,.5)';c.fillRect(VB.x,VB.y,VB.w,VB.h);deadSky(c,t,1)}c.restore()}
    if(rv.flash>0){c.fillStyle=dw?`rgba(255,240,200,${rv.flash*.8})`:`rgba(190,10,20,${rv.flash*.75})`;c.fillRect(VB.x,VB.y,VB.w,VB.h)}}
};
