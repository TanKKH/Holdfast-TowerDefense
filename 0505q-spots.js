/* ================= the road's helpers hit hard and rest long =================
   The wisp bloom, the toad, the bog gas and the snowman: bigger blows, longer rests. Every number is times eggK() (the road's health).
   spotRedo keeps 0505h-roads.js's answer to a tap with nothing in reach: aim at the empty road and rest SPOT_DRY.
   The snowballs are G.abx things (0505k-abil.js): plain numbers, ticked by AB_STEP.snowb, drawn in the air layer. Nothing here rolls in drawing. */

/* replace a helper's use() and rest, keeping 0505h's answer to a tap on an empty road */
function spotRedo(k,cool,use){const S=SPOT[k];if(!S)return;let cd=cool,dry=false;
  Object.defineProperty(S,'cool',{get(){if(dry){dry=false;return Math.min(SPOT_DRY,cd)}return cd},set(v){cd=v},configurable:true,enumerable:true});
  S.use=function(s){const r=use.call(this,s);if(r!==false)return r;const n0=spotNear;spotNear=(s2,range,n)=>spotDecoys(s2,range,n);
    try{use.call(this,s)}finally{spotNear=n0}if(!(s.act>0))s.act=.5;dry=true;return true}}

/* the wisp bloom */
spotRedo('flower',32,function(s){const d=G.dead;if(!spotShots(s,d?45:58,160,4,70,d?'#ff5a4a':'#f4fdff',d?'255,60,40':'150,220,255',{slow:.35,slowT:2,r:5,air:true,trail:d?'#ff9b8c':'#bfefff'}))return false;
  s.act=.6;SFX.zap();if(d)SFX.squelch();else SFX.chime(2);fx({k:'ring',x:s.x,y:s.y-(d?45:58),r0:6,r1:52,life:.4,col:d?'255,70,50':'170,230,255',lw:4});return true});

/* the toad: a middling enemy goes down whole */
const spotMid=e=>!!(e&&e.def&&!e.decoy&&!e.def.boss&&!e.def.mini&&!e.def.king&&!e.def.fly&&(e.def.hp||1e9)<=420);
spotRedo('toad',34,function(s){const es=spotNear(s,130,12,false);if(!es.length)return false;
  let e=null;for(const o of es)if(spotMid(o)&&(!e||o.hp>e.hp))e=o;if(!e)e=es[0];
  s.act=.5;fx({k:'tongue',x0:s.x,y0:s.y-19,x1:e.x,y1:aimY(e),life:.3,col:G.dead?'#b3262a':'#f277a0'});
  if(spotMid(e)){e.how='gone';kill(e,true);text(G.dead?'Swallowed':'Gulp',s.x,s.y-44,G.dead?'#ff5a4a':'#9be85a',20);SFX.squelch();
    for(let i=0;i<8;i++)part(e.x+rand(-8,8),aimY(e),rand(-40,40),rand(-80,-20),rand(.3,.6),rand(2.5,4),G.dead?'#b3262a':'#9be85a','dot')}
  else{hurt(e,160*eggK(),'true');e.stunT=Math.max(e.stunT,1.5);e.frozen=false;SFX.thump();if(!e.dead&&!e.decoy)text('Lash',e.x,aimY(e)-24,'#f277a0',16)}return true});

/* the bog gas poisons */
spotRedo('gas',28,function(s){let n=0;const dps=18*eggK();
  for(const e of G.enemies){if(e.dead||e.def.fly||d2(e.x,e.y,s.x,s.y)>75*75)continue;n++;hurt(e,12*eggK(),'true',0,'gas');if(e.dead)continue;
    e.abPs={dps:Math.max(dps,e.abPs&&e.abPs.until>G.time?e.abPs.dps:0),until:G.time+6};e.slowF=Math.max(e.slowT>0?e.slowF:0,.5);e.slowT=Math.max(e.slowT,3)}
  s.act=.6;SFX.squelch();fx({k:'ring',x:s.x,y:s.y,r0:10,r1:80,life:.5,col:'170,255,110',lw:6});
  for(let i=0;i<26;i++){const a=rand(TAU),q=rand(30,130);part(s.x,s.y,Math.cos(a)*q,Math.sin(a)*q*.5-50,rand(.4,.9),rand(3,7),pick(['#b9ff8a','#5fbf4a','#dfffb0','#8fdc5a']),'dot')}
  for(let i=0;i<8;i++)part(s.x+rand(-40,40),s.y+rand(-14,14),rand(-10,10),rand(-30,-10),rand(1,1.6),rand(10,16),'rgba(150,230,110,.35)','smoke');return true});

/* the snowman: three big snowballs */
spotRedo('snowman',36,function(s){const es=spotNear(s,190,3,true);if(!es.length)return false;const dmg=70*eggK();
  for(let i=0;i<3;i++){const e=es[i%es.length],p=e.def.fly?{x:e.x,y:e.y}:abLead(e,.8+i*.3,{}),dx=i>=es.length?rand(-26,26):0;
    abAdd({k:'snowb',x0:s.x+12,y0:s.y-50,x1:p.x+dx,y1:p.y+(dx?rand(-10,10):0),x:s.x+12,y:s.y-50,gy:s.y,t:-i*.32,dur:.8,h:110,dmg,r:46,rot:rand(TAU)})}
  s.act=.5;SFX.freeze();return true});
AB_STEP.snowb=function(o,dt){o.t+=dt;if(o.t<0)return true;const u=Math.min(1,o.t/o.dur);o.x=lerp(o.x0,o.x1,u);o.gy=lerp(o.y0+50,o.y1,u);o.y=lerp(o.y0,o.y1,u)-Math.sin(u*Math.PI)*o.h;o.rot+=dt*7;
  if(u<1)return true;
  for(const e of G.enemies){if(!abFoe(e)||d2(e.x,e.y,o.x1,o.y1)>o.r*o.r)continue;hurt(e,o.dmg,'true',0,'ice');if(!e.dead)abSlow(e,.5,3)}
  SFX.thump();SFX.freeze();if(!G.demo)G.shake=Math.max(G.shake,.15);fx({k:'ring',x:o.x1,y:o.y1,r0:10,r1:o.r+8,life:.45,col:G.dead?'140,215,255':'235,248,255',lw:6});
  for(let i=0;i<16;i++){const a=rand(TAU),q=rand(40,140);part(o.x1,o.y1-4,Math.cos(a)*q,Math.sin(a)*q*.5-rand(40,110),rand(.4,.8),rand(3,6),G.dead?pick(['#cfe9ff','#8fe0ff',BONE]):pick(['#ffffff','#eef6ff','#d8ecff']),'chunk')}
  for(let i=0;i<6;i++)part(o.x1+rand(-24,24),o.y1+rand(-8,8),rand(-20,20),rand(-30,-10),rand(.6,1),rand(10,16),'rgba(240,248,255,.6)','smoke');return false};
{const a0=abDrawAir;abDrawAir=function(c){a0(c);if(!G.abx)return;for(const o of G.abx){if(o.k!=='snowb'||o.t<0)continue;const D=G.dead;
    c.fillStyle='rgba(20,20,45,.22)';ell(c,o.x,o.gy,9,3.6);c.fill();c.save();c.translate(o.x,o.y);
    if(D)glow(c,0,0,16,'120,210,255',.55);ell(c,0,0,9.5,9.5);fs(c,D?'#cfe9ff':'#ffffff',OUT,1.6);c.rotate(o.rot);
    c.strokeStyle=D?'rgba(70,130,190,.55)':'rgba(170,195,225,.7)';c.lineWidth=1.2;c.beginPath();c.arc(0,0,6,.3,2.2);c.moveTo(-3,4);c.arc(0,0,4,2.6,4.1);c.stroke();
    if(D)drawSkull(c,0,.5,.32);else{c.fillStyle='rgba(255,255,255,.9)';ell(c,-3,-3.4,2.6,1.8);c.fill()}c.restore()}}}

Lang.add(String.raw`
;; the toad's lash at something too big to swallow
Lash
抽打
`);
