/* ================= the Kiln's and Moonwell's second forms, slower and harder Moonwells, less mending =================
     Fowler's Mortar (kiln, L3b)  kegs as the Shrapnel Kiln makes them, and a net mortar on the roof: every FOWL.every seconds a weighted net over the
       thickest knot of flyers within FOWL.reach of its reach (they are hauled down for FOWL.pin seconds: pinFlyer, 0490q-hook.js), or, when nothing
       flies, over the thickest crowd on foot: each one under it is held where it stands for FOWL.hold seconds (a big one half that, a boss only slowed),
       so the next keg lands on a crowd that cannot move. A flyer it hauls down lands tangled too.
     Moonlance (well, L3b)  slow heavy bolts, and every LANCE.every seconds a lance of moonlight falls on the toughest enemy in reach, LANCE.dmg magic,
       through armor and through half of its charms (LANCE.pierce). Mends no more than the Tidewell.
     Winter Star (well, L3a)  slow heavy bolts too (2 s, 72) and the freeze; Moonwells fire slowly so they do not play like the arrow towers.
     Mending  every Moonwell mends 8/12/16 a second, a tower or hero takes it from one Moonwell at a time (wellMend), and only half while something is
       striking it (within 2 s of a blow), so a tower under attack is not kept up forever.
   Pictures: 0490x-formart.js (TOWER_ART.kiln / .well at L3b, fowlerMouthArt, LANCE_ART). */
TOWERS.kiln.alt={name:"Fowler's Mortar",dname:'Shroud Mortar',up:'A net mortar on the roof. Every 3 seconds it throws a weighted net over the flyers in reach and hauls them down to the road for 3 seconds; when nothing flies it throws it over the thickest crowd on foot and holds them where they stand for 1.5 seconds. Its kegs land on whatever the net holds.',
  dmg:70,rate:2.2,range:205,splash:66,hp:650};
const FOWL={every:3,reach:1.25,net:70,pin:3,hold:1.5,big:.5,dmg:40};
TOWERS.well.dmg=[18,28,72];TOWERS.well.rate=[1.2,1.15,2];TOWERS.well.heal=[8,12,16];
TOWERS.well.up[2]='Slower, heavier bolts, and every 9 seconds it freezes everything in range.';
TOWERS.well.alt={name:'Moonlance',dname:'Pale Lance',up:'Slower, heavier bolts, and every 5 seconds a lance of moonlight falls on the toughest enemy in reach: 240 magic damage, through armor and through half of any charms.',
  dmg:56,rate:2.2,range:200,chain:3,slow:.36,heal:12,hp:375};
const LANCE={every:5,dmg:240,crown:3,pierce:.5};
CROWN_TEXT.kiln.b='Two kegs with every reload, and two nets with every throw.';CROWN_TEXT.well.b='The lance falls every 3 seconds.';
{const c0=crownStat;crownStat=function(t,k,v){if(t.type==='well'&&t.br==='b'&&k==='heal')return v;return c0(t,k,v)};}
DWORDS.push(["Fowler's Mortar",'Shroud Mortar'],['Moonlance','Pale Lance']);
/* hints and traits that name the current tower forms */
HORDE_BEAT.troll='Keep something hitting it all the time, or it mends. Burning keeps it from mending; a Crusher stun or a Winter Star freeze buys time.';
if(HORDE_BEAT.pale)HORDE_BEAT.pale='A Powder Kiln or a Wildfire Foundry where the road leaves the dark. They are weak, but there are always more.';
ENEMIES.bat.trait='Flies over your towers: walls cannot hold it. Arrows, bolts, hexes and nets reach it.';ENEMIES.drake.trait='Flies, and breathes fire on the towers it passes over. Arrows, bolts, hexes and nets reach it.';
if(typeof ZENEMIES!=='undefined'){if(ZENEMIES.bat)ZENEMIES.bat.trait='Bone and a little skin. Flies over your towers: walls cannot hold it. Arrows, bolts, hexes and shrouds reach it.';if(ZENEMIES.drake)ZENEMIES.drake.trait='Flies, and breathes grave-fire on the towers it passes over. Arrows, bolts, hexes and shrouds reach it. It never gets up.'}

/* ---------- mending: one Moonwell at a time, half while it is being struck (called from the Moonwell's turn in 04-game.js) ---------- */
function wellMend(o,h){if(G.time-(o.mendAt==null?-9:o.mendAt)<.9)return 0;o.mendAt=G.time;return G.time-(o.lastHit==null?-99:o.lastHit)<2?h*.5:h}

/* ---------- the turns of the two new forms, after the tower's own ---------- */
{const u0=updTower;updTower=function(t,dt){const r=u0.apply(this,arguments);
    if(!t.dead&&t.buildT>=1&&t.lvl>=3&&t.br==='b'&&!(t.frozT>0)&&!(t.dazeT>0)&&!(t.fixT>0)){if(t.type==='kiln')fowlTick(t,dt);else if(t.type==='well')lanceTick(t,dt)}return r};}
const fowlMouth=(a,o)=>{o=o||{};if(typeof fowlerMouthArt==='function')return fowlerMouthArt(a,o);o.x=Math.cos(a)*14;o.y=-80+Math.sin(a)*14;return o};
const TMP3={x:0,y:0};
const netFree=e=>!e.dead&&!e.pre&&!e.thru&&!e.under&&!e.hid&&!e.dk;
/* where to throw: the thickest knot of flyers in reach; failing that the thickest crowd on foot not already held */
function fowlPick(t,R){const r2=FOWL.net*FOWL.net;let tg=null,bn=0;
  for(const e of G.enemies){if(!netFree(e)||!e.def.fly||d2(e.x,e.y,t.x,t.y)>R*R)continue;let n=0;for(const o of G.enemies)if(netFree(o)&&o.def.fly&&d2(o.x,o.y,e.x,e.y)<r2)n++;if(n>bn){bn=n;tg=e}}
  if(tg)return tg;
  for(const e of G.enemies){if(!netFree(e)||e.def.fly||(e.tangT>.3)||d2(e.x,e.y,t.x,t.y)>R*R)continue;let n=0;for(const o of G.enemies)if(netFree(o)&&!o.def.fly&&!(o.tangT>.3)&&d2(o.x,o.y,e.x,e.y)<r2)n++;if(n>bn){bn=n;tg=e}}
  return tg}
function fowlTick(t,dt){const q=t.q,every=FOWL.every;q.net=Math.min(1,(q.net==null?1:q.net)+dt/every);q.nfire=Math.max(0,(q.nfire||0)-dt*2.5);if(q.naim==null)q.naim=-Math.PI/2;q.ncd=(q.ncd==null?.6:q.ncd)-dt;
  const R=reach(t)*FOWL.reach,tg=fowlPick(t,R);
  if(!tg){q.naim=lerp(q.naim,-Math.PI/2+Math.sin(G.time*.5+t.ph)*.3,Math.min(1,dt*2));return}
  q.naim=lerp(q.naim,-Math.PI/2+clamp((tg.x-t.x)/(R*.9),-1,1)*.9,Math.min(1,dt*6));
  if(q.ncd>0)return;q.ncd=every;q.net=0;q.nfire=1;SFX.shot('hook',t.x);
  const fly=!!tg.def.fly,dmg=FOWL.dmg*rally(t.x,t.y);
  for(let k=0,n=1;k<n;k++){let g=tg;if(k){let bd=1e9;for(const e of G.enemies){if(e===tg||!netFree(e)||!!e.def.fly!==fly||d2(e.x,e.y,t.x,t.y)>R*R)continue;const d=d2(e.x,e.y,tg.x,tg.y);if(d>FOWL.net*FOWL.net*2.2&&d<bd){bd=d;g=e}}if(g===tg)break}
    const m=fowlMouth(q.naim,TMP3),x0=t.x+m.x,y0=t.y+m.y,y1=fly?aimY(g):g.y,d=Math.hypot(g.x-x0,y1-y0);
    G.projs.push({k:'hnet',fowl:1,gnd:!fly,x0,y0,x1:g.x,y1,tgt:g,dmg,r:FOWL.net,pin:FOWL.pin,tw:null,t:-k*.2,dur:clamp(d/480,.3,.75),h:fly?40:85,x:x0,y:y0,px:x0,py:y0})}}
/* held where it stands (a boss is only slowed); its walk is undone while the hold lasts, and it stands still for the kegs that lead their targets */
function tangle(e,s){const D=EDEF(e.type);if(D.boss){e.slowT=Math.max(e.slowT,s);e.slowF=Math.max(e.slowF||0,.5);return}if(D.lives>=2||BIG.has(e.type))s*=FOWL.big;e.tangT=Math.max(e.tangT||0,s);
  if(!G.told.tangle&&!G.demo&&!G.sandbox){G.told.tangle=1;text('Caught in the net',e.x,e.y-58,'#ffe08a',17)}}
{const p0=updProj;updProj=function(p,dt){if(p.k!=='hnet'||!p.fowl)return p0(p,dt);
    p.t+=dt;if(p.t<0)return true;const g=p.tgt;if(g&&!g.dead){p.x1=g.x;p.y1=p.gnd?g.y:aimY(g)}const u=Math.min(1,p.t/p.dur);p.px=p.x;p.py=p.y;p.x=lerp(p.x0,p.x1,u);p.y=lerp(p.y0,p.y1,u)-Math.sin(u*Math.PI)*p.h;
    if(u<1)return true;
    fx({k:'hnet',x:p.x1,y:p.y1,r:p.r,life:.45});SFX.play('ehit',p.x1,{rate:.6});
    for(const e of G.enemies){if(!netFree(e))continue;const fly=!!e.def.fly;if(p.gnd===fly&&!e.pin)continue;if(d2(e.x,fly?aimY(e):e.y,p.x1,p.y1)>p.r*p.r)continue;
      hurt(e,p.dmg,'phys');if(e.dead)continue;if(fly){if(pinFlyer(e,p.pin,null,'net',0))tangle(e,FOWL.hold)}else tangle(e,FOWL.hold)}
    return false};}
{const u0=updEnemy;updEnemy=function(e,dt){if(!(e.tangT>0)||e.dead)return u0(e,dt);e.tangT-=dt;const w=e.state==='walk',d=e.d,x=e.x,y=e.y;const r=u0(e,dt);if(w&&e.state==='walk'&&!e.dead){e.d=d;e.x=x;e.y=y;e.v=0}return r};}
{const r0=renderEnemy;renderEnemy=function(c,e){const r=r0(c,e);if(e.tangT>0&&!e.pin&&!e.dead&&typeof HOOK_ART!=='undefined'&&HOOK_ART.pinned)HOOK_ART.pinned(c,e.x,aimY(e),e.def.r||10,G.time+e.t,G.dead,'net',false);return r};}

/* ---------- the Moonlance: it gathers light, then a lance falls on the toughest enemy in reach ---------- */
function lanceTick(t,dt){const q=t.q;q.lfire=Math.max(0,(q.lfire||0)-dt*1.8);q.lance=Math.min(1,(q.lance||0)+dt/LANCE.every);if(q.lance<1)return;
  const R=reach(t);let tg=null,bh=0;for(const e of G.enemies){if(!netFree(e)||d2(e.x,e.y,t.x,t.y)>R*R)continue;if(e.hp>bh){bh=e.hp;tg=e}}
  if(!tg)return;q.lance=0;q.lfire=1;fx({k:'lance',x:tg.x,y:tg.y,life:.6});if(!SFX.play('shot_well',tg.x,{rate:.55,vol:1.15}))SFX.zap();
  hurt(tg,LANCE.dmg*rally(t.x,t.y)*(t.crown?CROWN.dmg:1)*critAt(t.x,t.y)*(1-(tg.def.mres||0)*(1-LANCE.pierce)),'true',false,'zap')}   /* magic that half the charms turn (none of the plate) */
function lanceDraw(c){for(const f of G.fx){if(f.k!=='lance')continue;const u=1-f.life/f.max;
    if(typeof LANCE_ART!=='undefined'&&LANCE_ART.strike)LANCE_ART.strike(c,f.x,f.y,u,G.time,G.dead);
    else{const a=1-u;c.save();c.globalAlpha=a;c.fillStyle=G.dead?'rgba(190,230,170,.8)':'rgba(225,238,255,.85)';c.fillRect(f.x-6*a,f.y-420,12*a,420);ell(c,f.x,f.y,30*(.5+u),11*(.5+u));c.fill();c.restore()}}}
{const d0=drawHawks;drawHawks=function(c){d0(c);lanceDraw(c)};}

