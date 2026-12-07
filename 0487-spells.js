/* ================= spells: won in battle from omens =================
   A Loadout panel on the road's sheet (Hero, Towers, Spells) where the player favors two spells, and omens in battle.
   SPELLS: eight spells, each with a job of its own and a dead-world form. Greenwood Vale opens four; each road won opens one more; the dead world has all.
   Omens (when: see spellsReset): the battle stops and the sky offers opened spells (a favored one always among them, if any is open); pick one. Two spell
   buttons at most (sp2, sp3, keys 4 and 5); a spell picked again becomes II (30% stronger, 20% quicker to recharge). One free "draw again" a road.
   Trials that bar spells have no omens. The sandbox starts with the two favored spells.
   The look of each spell on the field is SPELL_ART (0469-towerart.js), drawn in three layers (ground, air, screen) from G.spfx. */
const SPELLS=[
  {id:'thorn',name:'Thornbind',dname:'Grave grip',aim:'spot',cd:40,open:-1,role:'Hold, tap a spot',short:'Thorns hold everyone on foot for 3 seconds',
    text:'Thorns burst from the road: everyone on foot within 70 is held for 3 seconds (a boss for 1) and takes 10 a second. Flyers fly over it.',
    dtext:'Bone hands grab from the ground; whatever dies in their grip stays down.'},
  {id:'gale',name:'Gale',dname:'Ash wind',aim:'road',cd:45,open:-1,role:'Push back, tap the road',short:'Blows everything near a spot back down the road',
    text:'A gust down the road: everything within 90 is blown 90 back the way it came; flyers 140 and dizzy for a second; a boss only 30.',
    dtext:'A howling wind of ash; a body about to get up is blown over and has to start again.'},
  {id:'hymn',name:'War hymn',dname:'Dirge',aim:'none',cd:60,open:-1,role:'Every tower faster, at once',short:'Every tower shoots 40% faster for 8 seconds',
    text:'For 8 seconds every tower shoots 40% faster and the hero hits 25% harder.',
    dtext:'A funeral bell tolls; what falls while it tolls does not get up.'},
  {id:'wrath',name:'Wrath of the sky',dname:'Red thunder',aim:'none',cd:55,open:-1,role:'Strike the strongest, at once',short:'Lightning on the five toughest',
    text:'Lightning strikes the five toughest enemies on the whole field for 140 each, flyers too. No aiming: it finds the Brutes, the trolls, the boss.',
    dtext:'Red lightning that burns: what it kills does not get up.'},
  {id:'arms',name:'Call to arms',dname:'Grave levy',aim:'road',cd:50,open:0,role:'Block, tap the road',short:'Three militiamen hold the road for 20 seconds',
    text:'Three militiamen spring up on the road for 20 seconds. Each holds one enemy and fights (150 health).',
    dtext:'Three skeletons climb out of the road.'},
  {id:'hour',name:'Hourglass',dname:'Stilled hour',aim:'none',cd:70,open:1,role:'Slow everything, at once',short:'Every enemy at half speed for 6 seconds',
    text:'For 6 seconds every enemy on the field moves and attacks at half speed. Your towers do not slow.',
    dtext:'The blood moon stops in the sky; the rings round the bodies stop closing.'},
  {id:'doom',name:'Doom mark',dname:"Death's seal",aim:'enemy',cd:45,open:2,role:'Boss killer, tap an enemy',short:'One enemy takes double damage for 10 seconds',
    text:'The marked enemy takes double damage from everything for 10 seconds. If it dies marked, the mark leaps to the toughest enemy within 150.',
    dtext:'A sealed body never gets up, a boss included.'},
  {id:'phoenix',name:'Phoenix ash',dname:'Wraith keep',aim:'none',cd:0,once:true,open:3,role:'Bring a tower back, at once',short:'The last tower you lost rises again',
    text:'The last tower you lost in this battle rises from its rubble at its level, with half health. Once a road.',
    dtext:'There is no repair in the dead world: the lost tower comes back as a ghost of itself for 25 seconds, then falls again.'}];
const SPELL_BY={};for(const s of SPELLS)SPELL_BY[s.id]=s;
const SPELL_ICON={
  thorn:'<svg viewBox="0 0 40 40"><path d="M7 33C9 22 21 27 20 17C19 9 29 6 33 12" fill="none" stroke="#2b2130" stroke-width="6.5" stroke-linecap="round"/><path d="M7 33C9 22 21 27 20 17C19 9 29 6 33 12" fill="none" stroke="#7bbf4a" stroke-width="3.6" stroke-linecap="round"/><path d="M11 25l-5-2 4 5zM18 23l5 3-1-5zM20 13l-5-1 4 4zM27 8l1-5 2 5z" fill="#e9f6d0" stroke="#2b2130" stroke-width="1.2" stroke-linejoin="round"/><path d="M31 15c4 0 6 3 5 6-4 0-6-3-5-6z" fill="#a8e06a" stroke="#2b2130" stroke-width="1.4"/></svg>',
  gale:'<svg viewBox="0 0 40 40"><g fill="none" stroke-linecap="round"><path d="M5 14h18a5 5 0 1 0-5-5" stroke="#2b2130" stroke-width="6"/><path d="M5 14h18a5 5 0 1 0-5-5" stroke="#fff" stroke-width="3"/><path d="M5 22h25a5 5 0 1 1-5 5" stroke="#2b2130" stroke-width="6"/><path d="M5 22h25a5 5 0 1 1-5 5" stroke="#e6f8ff" stroke-width="3"/><path d="M9 30h8" stroke="#2b2130" stroke-width="5"/><path d="M9 30h8" stroke="#bfe8ff" stroke-width="2.4"/></g></svg>',
  arms:'<svg viewBox="0 0 40 40"><path d="M31 4L13 34" stroke="#2b2130" stroke-width="5" stroke-linecap="round"/><path d="M31 4L13 34" stroke="#b57d47" stroke-width="2.6" stroke-linecap="round"/><path d="M29 2l6-1-1 6z" fill="#dfe5ee" stroke="#2b2130" stroke-width="1.5" stroke-linejoin="round"/><path d="M7 27c0-8 6-13 13-13s13 5 13 13z" fill="#cfd6e0" stroke="#2b2130" stroke-width="2" stroke-linejoin="round"/><path d="M12 21c2-3 5-4 8-4" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/><path d="M4 28h32" stroke="#2b2130" stroke-width="5.5" stroke-linecap="round"/><path d="M4 28h32" stroke="#9aa4b5" stroke-width="3" stroke-linecap="round"/><path d="M20 14c0-5 3-8 8-8" fill="none" stroke="#2b2130" stroke-width="5" stroke-linecap="round"/><path d="M20 14c0-5 3-8 8-8" fill="none" stroke="#e8574b" stroke-width="2.6" stroke-linecap="round"/></svg>',
  hymn:'<svg viewBox="0 0 40 40"><path d="M5 29c9 1 17-4 22-13l7 4c-6 10-17 15-29 13z" fill="#f1e2b8" stroke="#2b2130" stroke-width="2" stroke-linejoin="round"/><path d="M27 16l7 4 2.5-5.5-7-4z" fill="#c9a24a" stroke="#2b2130" stroke-width="1.8" stroke-linejoin="round"/><path d="M10 30.5l1-4M16 29.5v-4M22 27l-1-4" stroke="#b5651d" stroke-width="1.6"/><path d="M11 6v9M11 6l7-2v9" fill="none" stroke="#2b2130" stroke-width="2"/><circle cx="9.3" cy="15.2" r="2.4" fill="#fff" stroke="#2b2130" stroke-width="1.5"/><circle cx="16.3" cy="13.2" r="2.4" fill="#fff" stroke="#2b2130" stroke-width="1.5"/></svg>',
  wrath:'<svg viewBox="0 0 40 40"><path d="M9 17a6 6 0 0 1 4-10 8 8 0 0 1 15 1 5 5 0 0 1 3 9z" fill="#e8e2f6" stroke="#2b2130" stroke-width="2" stroke-linejoin="round"/><path d="M21 15l-7 11h6l-4 11 11-15h-6l4-7z" fill="#ffe36b" stroke="#2b2130" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  hour:'<svg viewBox="0 0 40 40"><path d="M12 7c0 8 7 9 7 13s-7 5-7 13h16c0-8-7-9-7-13s7-5 7-13z" fill="#e6f4ff" stroke="#2b2130" stroke-width="2" stroke-linejoin="round"/><path d="M15 11h10c-1 3-4 5-5 6-1-1-4-3-5-6zM13.6 32c1-4 5-6 6.4-6s5.4 2 6.4 6z" fill="#f2c45a"/><path d="M20 18v8" stroke="#f2c45a" stroke-width="1.4"/><path d="M9 5h22M9 35h22" stroke="#2b2130" stroke-width="5" stroke-linecap="round"/><path d="M9 5h22M9 35h22" stroke="#b57d47" stroke-width="2.6" stroke-linecap="round"/></svg>',
  doom:'<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="13" fill="none" stroke="#2b2130" stroke-width="5"/><circle cx="20" cy="20" r="13" fill="none" stroke="#ff9aa8" stroke-width="2.4"/><path d="M20 3v8M20 29v8M3 20h8M29 20h8" stroke="#2b2130" stroke-width="4.5" stroke-linecap="round"/><path d="M20 3v8M20 29v8M3 20h8M29 20h8" stroke="#ffe0e4" stroke-width="2" stroke-linecap="round"/><path d="M11 20c3-5 15-5 18 0-3 5-15 5-18 0z" fill="#fff" stroke="#2b2130" stroke-width="1.8"/><circle cx="20" cy="20" r="3.4" fill="#b3262a" stroke="#2b2130" stroke-width="1.4"/></svg>',
  phoenix:'<svg viewBox="0 0 40 40"><path d="M20 4c3 5 9 6 14 4-2 6-6 9-10 10 4 1 7 4 8 8-5-2-8-2-12 0-4-2-7-2-12 0 1-4 4-7 8-8-4-1-8-4-10-10 5 2 11 1 14-4z" fill="#ffb347" stroke="#2b2130" stroke-width="1.8" stroke-linejoin="round"/><path d="M20 9c1 3 3 5 5 6-2 1-4 3-5 6-1-3-3-5-5-6 2-1 4-3 5-6z" fill="#fff3c0"/><path d="M13 37v-8h3v2h2v-2h4v2h2v-2h3v8z" fill="#cfd6e0" stroke="#2b2130" stroke-width="1.6" stroke-linejoin="round"/></svg>'};
const SPELL_BG={thorn:['#b6e27a','#2f6a2a'],gale:['#d8f4ff','#3b7fa6'],arms:['#ff9a86','#8a2420'],hymn:['#ffd98a','#b5651d'],wrath:['#d9c2ff','#4a2a8a'],hour:['#ffe9b0','#7a6a3a'],doom:['#ff8a9a','#5a0c22'],phoenix:['#ffc46a','#a8321d']};
const SNM=s=>DEAD?s.dname:s.name;
const spellOpen=s=>G.sandbox||DEAD||s.open<0||!!(plSave().stars[s.open]&&plSave().stars[s.open][0]>0);
const spellOpenOut=s=>DEAD||s.open<0||!!(Save.data.stars[s.open]&&Save.data.stars[s.open][0]>0);   /* outside a battle (the sheet, the Almanac) */
const favs=()=>{const f=plSave().favs;return Array.isArray(f)?f.filter(id=>SPELL_BY[id]):[]};

/* the militia's standard: a temporary tower on the road whose men use the Muster yard's code */
TOWERS.levy={names:['Militia standard'],dnames:['Bone standard'],role:'Three men called to the road',desc:'',up:[''],cost:[0],hp:[300],armor:[.1],block:[0],range:[120],dmg:[0],rate:[0],top:[60],max:1,temp:20,
  troops:[3],thp:[150],tdmg:[10],trate:[1],tarmor:[.1],tspd:[70],resp:[999],tblock:[1],hound:[0],bow:[0],brange:[0],volley:[0],charge:[0]};
TWIN_TICK.levy=(t,dt,l,B,top)=>musterTick(t,dt,l,B);
if(!TOWER_ART.levy)TOWER_ART.levy=function(c,l,st){line(c,0,2,0,-58,OUT,4.6);line(c,0,2,0,-58,'#7c5228',2.8);flag(c,0,-56,st.t,'#c8443a',20,13)};

/* ---------- the state of a battle ---------- */
function spellsReset(){G.ss=[null,null];G.spfx=[];G.zones=[];G.redraw=1;G.omenAt=[];G.omenK=0;G.omenOn=false;G.lost=null;G.hymnT=0;G.hourT=0;G.hymnK=1;G.hourK=.5;G.dirgeT=0;G.starR=0;
  /* two omens a road, a third and two thirds of the way in; the second leans to making a held spell stronger. A third omen near the end (85% of the way)
     offers no new spell, only making what is held stronger (a spell's II, Starfall's next rank), so all three Starfall ranks can be had without more spells */
  if(G.mode==='play'&&!G.demo&&G.mod&&G.mod.spells!==false){const n=G.waves?G.waves.length:0;if(n>=4){const a=[1/3,2/3].map(k=>Math.max(1,Math.round(n*k)-1)),c=Math.round(n*.85)-1;if(c>a[1]&&c<n-1)a.push(c);G.omenAt=a}}
  if(G.sandbox){const f=favs().filter(id=>spellOpen(SPELL_BY[id]));(f.length?f:['thorn','wrath']).slice(0,2).forEach((id,i)=>G.ss[i]={id,rank:1,cd:0})}
  spellsHud()}
const _setupLevel=setupLevel;setupLevel=function(){const r=_setupLevel.apply(this,arguments);spellsReset();return r};
const rankK=sl=>sl&&sl.rank>1?1.3:1;
function spellCdOf(sl){const s=SPELL_BY[sl.id];return s.once?Infinity:G.sandbox?1:s.cd*(sl.rank>1?.8:1)}

/* ---------- casting ---------- */
function spellRoad(x,y,r){let best=null,bd=(r||70)*(r||70);for(const p of G.L.P){const a=p.pts;for(let i=0;i<a.length;i+=2){const d=d2(a[i][0],a[i][1],x,y);if(d<bd){bd=d;best={x:a[i][0],y:a[i][1],d:i*STEP,path:p}}}}return best}
function spfx(o){o.t=0;o.seed=vrand();o.dead=!!G.dead;G.spfx.push(o);return o}
function castSpell(i,x,y){const sl=G.ss[i];if(!sl||sl.cd>0||!G.mod.spells)return false;const s=SPELL_BY[sl.id],k=rankK(sl),hm=G.L.hpMul||1;let ok=true;
  if(s.id==='thorn'){const r=70*(k>1?1.15:1),hold=3*k;G.zones.push({k:'thorn',x,y,r,t:0,dur:hold,tick:0,dps:10*k*hm});spfx({id:'thorn',x,y,r,dur:hold,rank:sl.rank});SFX.crumble();
    for(const e of G.enemies){if(e.dead||e.def.fly||e.pre||d2(e.x,e.y,x,y)>r*r)continue;grip(e,e.def.boss?1:hold)}}
  else if(s.id==='gale'){const q=spellRoad(x,y,90);if(!q){ok=false;text('Only on the road',x,y-10,'#ff9b8c',16)}else{const r=90*(k>1?1.15:1);pathAt(q.path,Math.max(0,q.d-12),TMP);const dx=TMP.x-q.x,dy=TMP.y-q.y,l=Math.hypot(dx,dy)||1;
    spfx({id:'gale',x:q.x,y:q.y,r,dur:.9,dir:[dx/l,dy/l],rank:sl.rank});SFX.thunder();
    for(const e of G.enemies){if(e.dead||e.pre||e.under||d2(e.x,e.y,q.x,q.y)>r*r)continue;const push=(e.def.boss?30:e.def.fly?140:90)*k;
      if(e.tower){if(e.slot>=0)e.tower.slots[e.slot]=null;e.tower=null;e.slot=-1}if(e.state!=='walk'&&!e.def.boss)e.state='walk';e.ex=e.ey=0;e.d=Math.max(0,e.d-push);place(e);if(e.def.fly)e.stunT=Math.max(e.stunT,1);
      part(e.x,aimY(e),dx/l*80,dy/l*80-20,.5,4,'rgba(220,230,210,.7)','smoke')}
    if(G.dead)for(const o of G.corpses)if(d2(o.x,o.y,q.x,q.y)<r*r)o.t=0}}
  else if(s.id==='hymn'){G.hymnT=8*k;G.hymnK=k;if(G.dead)G.dirgeT=8*k;for(const t of G.towers)if(!t.dead&&t.buildT>=1)spfx({id:'hymn',x:t.x,y:t.y,top:t.def.top[t.lvl-1],dur:8*k,rank:sl.rank,tw:t});SFX.horn()}
  else if(s.id==='wrath'){const ts=G.enemies.filter(e=>!e.dead&&!e.pre&&!e.under).sort((a,b)=>b.hp-a.hp).slice(0,5);if(!ts.length){ok=false;text('Nothing to strike',CAM.x+VW/(2*CAM.z),CAM.y+120,'#ff9b8c',16)}
    ts.forEach((e,j)=>G.zones.push({k:'wrath',e,t:-j*.09,dmg:140*k*hm,rank:sl.rank}));G.shake=Math.max(G.shake,.35)}
  else if(s.id==='arms'){const q=stakeSpot(x,y);if(!q){ok=false;text('Only on open road',x,y-10,'#ff9b8c',16)}else{
    const plot={x:q.x,y:q.y,special:null,tower:null,rubble:0,anchors:anchorsFor(G.L,q.x,q.y)},t=buildTower(plot,'levy',true);t.spent=0;t.buildT=1;t.q.rally={x:q.x,y:q.y,path:q.path,d:q.d};
    musterTroops(t);for(const u of t.q.troops){u.hp=u.maxHp=Math.round(150*k*(1+.15*perk('b1')));u.downT=.12*u.i;if(k>1)u.kind='arms'}   /* II calls men-at-arms, blue shields */
    spfx({id:'arms',x:q.x,y:q.y,r:40,dur:.7,rank:sl.rank});SFX.horn();SFX.build()}}
  else if(s.id==='hour'){G.hourT=6*(k>1?1.2:1);G.hourK=k>1?.4:.5;spfx({id:'hour',x:0,y:0,dur:G.hourT,rank:sl.rank,screen:true});SFX.freeze()}
  else if(s.id==='doom'){let e=null,bd=46*46;for(const o of G.enemies){if(o.dead||o.pre)continue;const oy=o.def.fly?o.y-46:o.y-o.def.h*.5,d=d2(o.x,oy,x,y);if(d<bd){bd=d;e=o}}
    if(!e){ok=false;text('Tap an enemy',x,y-10,'#ff9b8c',16)}else{markDoom(e,10*(k>1?1.3:1),2*(k>1?1.15:1),sl.rank);SFX.sting()}}
  else if(s.id==='phoenix'){const L=G.lost;if(!L){ok=false;text('No tower has fallen',CAM.x+VW/(2*CAM.z),CAM.y+120,'#ff9b8c',17)}else if(L.plot.tower){ok=false;text('Its ground is taken',L.plot.x,L.plot.y-40,'#ff9b8c',16)}else{
    const t=buildTower(L.plot,L.type,true);t.spent=L.spent||t.spent;for(let l=1;l<L.lvl;l++)upgradeTower(t,true,L.br);t.pop=0;t.buildT=1;t.hp=t.maxHp*(k>1?.75:.5);if(L.crown&&!G.crowned){}
    if(G.dead)t.ghostT=25;G.lost=null;spfx({id:'phoenix',x:t.x,y:t.y,top:t.def.top[t.lvl-1],dur:1.8,rank:sl.rank});SFX.upgrade()}}
  if(!ok){SFX.deny();return false}
  sl.cd=spellCdOf(sl);G.cast=false;G.stats&&(G.stats.spells=(G.stats.spells||0)+1);return true}
function grip(e,T){e.stunT=Math.max(e.stunT||0,T);e.frozen=false;e.gripT=Math.max(e.gripT||0,T)}
function markDoom(e,T,mul,rank){e.doomT=T;e.doomK=mul;e.doomR=rank||e.doomR||1;spfx({id:'doom',x:e.x,y:e.y,dur:T,rank:e.doomR,e,h:e.def.h})}

/* ---------- each frame ---------- */
const _update=update;update=function(dt){if(G.omenOn)return;
  const k=G.hourT>0?G.hourK:1;_update(dt);
  if(!G.ss)return;
  if(G.hymnT>0)G.hymnT-=dt;if(G.dirgeT>0)G.dirgeT-=dt;if(G.hourT>0)G.hourT-=dt;
  {const _PP=G.players||[];if(_PP.length){for(const _p of _PP){if(!_p.ss)continue;for(const sl of _p.ss)if(sl&&sl.cd>0&&sl.cd!==Infinity)sl.cd=Math.max(0,sl.cd-dt)}}else for(const sl of G.ss)if(sl&&sl.cd>0&&sl.cd!==Infinity)sl.cd=Math.max(0,sl.cd-dt)}
  for(let i=G.zones.length-1;i>=0;i--){const z=G.zones[i];z.t+=dt;
    if(z.k==='thorn'){z.tick-=dt;if(z.tick<=0){z.tick=.25;for(const e of G.enemies){if(e.dead||e.def.fly||e.pre||d2(e.x,e.y,z.x,z.y)>z.r*z.r)continue;if(!e.def.boss||z.t<1)grip(e,.3);plAs(z.owner,()=>hurt(e,z.dps*.25,'true',true,'crush'))}}if(z.t>=z.dur)G.zones.splice(i,1)}
    else if(z.k==='wrath'){if(z.t>=0){const e=z.e;G.zones.splice(i,1);if(e.dead)continue;spfx({id:'wrath',x:e.x,y:e.def.fly?e.y-46:e.y,h:e.def.h,dur:.55,rank:z.rank||1});fx({k:'flash',x:e.x,y:e.y-e.def.h*.5,r:40,life:.15,cool:true});
      if(G.dead)e.wrathK=1;plAs(z.owner,()=>hurt(e,z.dmg,'true',false,G.dead?'fire':'zap'));SFX.zap()}}}
  for(const e of G.enemies){if(e.gripT>0)e.gripT-=dt;if(e.doomT>0){e.doomT-=dt}}
  for(const t of G.towers)if(t.ghostT>0){t.ghostT-=dt;if(t.ghostT<=0&&!t.dead){t.ghostT=0;t.lastKind='fire';destroyTower(t)}}
  for(let i=G.spfx.length-1;i>=0;i--){const f=G.spfx[i];f.t+=dt;if(f.e){f.x=f.e.x;f.y=f.e.def.fly?f.e.y-46:f.e.y;if(f.e.dead||!(f.e.doomT>0))f.t=Math.max(f.t,f.dur-.3)}if(f.tw&&f.tw.dead)f.t=f.dur;if(f.t>=f.dur)G.spfx.splice(i,1)}};
/* the Hourglass: enemies move and attack at half speed (their whole update runs slower) */
const _updEnemy=updEnemy;updEnemy=function(e,dt){_updEnemy(e,G.hourT>0?dt*G.hourK:dt)};
/* the War hymn: towers 40% faster and the hero 25% harder, through the drum's own bonus */
const _drumAt=drumAt;drumAt=function(x,y,key){let v=_drumAt(x,y,key);if(G.hymnT>0){if(key==='haste')v+=.4*G.hymnK;else if(key==='hero')v+=.25*G.hymnK}return v};
/* the Doom mark doubles every blow; the dead world's forms keep bodies down */
const _hurt=hurt;hurt=function(e,amt,kind,q,how){if(!e||e.dead){return _hurt(e,amt,kind,q,how)}const doom=e.doomT>0;if(doom)amt*=e.doomK||2;
  if(G.dead&&(doom||e.gripT>0||G.dirgeT>0||e.wrathK))e.noRise=true;const rem=doom?e.doomT:0;_hurt(e,amt,kind,q,how);
  if(doom&&e.dead){let best=null;for(const o of G.enemies){if(o.dead||o===e||o.pre||d2(o.x,o.y,e.x,e.y)>150*150)continue;if(!best||o.hp>best.hp)best=o}if(best&&rem>.3)markDoom(best,rem,e.doomK||2)}};
const _death=Night.death;Night.death=function(e,reward){if(e.noRise)e.risen=true;return _death.call(this,e,reward)};
const _nightUpdate=Night.update;Night.update=function(dt){if(G.hourT>0&&G.dead){const cs=G.corpses;for(const o of cs)o.t-=dt*(G.moon?2:1)}return _nightUpdate.call(this,dt)};
/* a lost tower is remembered for the Phoenix ash */
const _destroyTower=destroyTower;destroyTower=function(t){if(!t.def.temp&&t.type!=='levy'&&t.type!=='icewall'&&!t.ghostT&&t.plot&&G.plots.includes(t.plot))G.lost={type:t.type,lvl:t.lvl,br:t.br,plot:t.plot,spent:t.spent};return _destroyTower(t)};
const _leaveTower=leaveTower;leaveTower=function(t){if(t.type==='levy'){text(DEAD?'Back into the ground':'The levy goes home',t.x,t.y-60,'#dfe5ee',15);removeTower(t);return}return _leaveTower(t)};
/* a ghost tower is drawn pale */
const _renderTower=renderTower;renderTower=function(c,t){if(t.ghostT>0){c.save();c.globalAlpha=.55+.15*Math.sin(G.time*5);_renderTower(c,t);c.restore()}else _renderTower(c,t)};

/* ---------- a spell's II in a colour of its own ----------
   II is drawn through tintCtx: every colour the art sets (fills, strokes, gradients, so the glows too) is turned to the spell's II colour (SPELL_II: dh
   turns the hue by that much, H sets it, s scales the saturation, smin gives greys and whites that much colour). Black outlines and dark shades stay.
   Thornbind II golden briars, Gale II a teal storm, War hymn II crimson, Wrath II gold, Call to arms II blue (and its men are men-at-arms), Hourglass II
   deep blue, Doom mark II violet. Colours are worked out once and kept (TINTC). */
const SPELL_II={thorn:{dh:-52,s:1.15},gale:{H:172,smin:.55},hymn:{dh:-58,s:1.1},wrath:{H:44,s:1.25,smin:.6},arms:{H:214,s:1.1},hour:{H:232,s:1.2,smin:.3},doom:{dh:-82,s:1.1}};
const TINTC=new Map();
function tintCol(v,T){if(typeof v!=='string')return v;let m=TINTC.get(T);if(!m){m=new Map();TINTC.set(T,m)}let o=m.get(v);if(o!==undefined)return o;o=v;
  let r,g,b,a=1,q;
  if(v[0]==='#'){const h=v.slice(1);if(h.length===3){r=parseInt(h[0]+h[0],16);g=parseInt(h[1]+h[1],16);b=parseInt(h[2]+h[2],16)}else if(h.length>=6){r=parseInt(h.slice(0,2),16);g=parseInt(h.slice(2,4),16);b=parseInt(h.slice(4,6),16)}}
  else if((q=/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)$/.exec(v))){r=+q[1];g=+q[2];b=+q[3];if(q[4]!=null)a=+q[4]}
  if(r!=null&&!isNaN(r)){r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn;let h=0,s=d?d/(1-Math.abs(2*l-1)):0;
    if(d){h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;h*=60;if(h<0)h+=360}
    if(l>.13&&(s>.08||T.smin)){h=T.H!=null?T.H:(h+(T.dh||0)+360)%360;s=Math.min(1,Math.max(s*(T.s||1),l>.22?T.smin||0:0));
      const C=(1-Math.abs(2*l-1))*s,X=C*(1-Math.abs((h/60)%2-1)),M=l-C/2;let R,G2,B2;
      if(h<60){R=C;G2=X;B2=0}else if(h<120){R=X;G2=C;B2=0}else if(h<180){R=0;G2=C;B2=X}else if(h<240){R=0;G2=X;B2=C}else if(h<300){R=X;G2=0;B2=C}else{R=C;G2=0;B2=X}
      o=`rgba(${Math.round((R+M)*255)},${Math.round((G2+M)*255)},${Math.round((B2+M)*255)},${a})`}}
  m.set(v,o);return o}
/* the battle's canvas as the spell's art sees it: the same, but every colour it is given goes through tintCol (a gradient's stops too) */
function tintCtx(c,T){const B=new Map();return new Proxy(c,{
  get(o,k){const v=o[k];if(typeof v!=='function')return v;let f=B.get(k);
    if(!f){f=k==='createRadialGradient'||k==='createLinearGradient'?(...a)=>{const g=v.apply(o,a);return{__g:g,addColorStop:(p,col)=>g.addColorStop(p,tintCol(col,T))}}:v.bind(o);B.set(k,f)}return f},
  set(o,k,v){if(v&&v.__g)v=v.__g;else if(k==='fillStyle'||k==='strokeStyle'||k==='shadowColor')v=tintCol(v,T);o[k]=v;return true}})}

/* ---------- drawn on the field: three layers, from SPELL_ART ---------- */
function spellLayer(c,layer){if(!G.spfx||!G.spfx.length||typeof SPELL_ART==='undefined')return;
  for(const f of G.spfx){const A=SPELL_ART[f.id];if(!A||!!f.screen!==(layer==='screen'))continue;f.dead=!!G.dead;const lite=f.id==='hymn'&&(GFX.lv|0)<3;if(lite)NOGLOW=true;c.save();try{const T=f.rank>1&&SPELL_II[f.id],cc=T?tintCtx(c,T):c;if(layer!=='screen')cc.translate(f.x,f.y);A(cc,f,layer)}catch(er){console.error(er)}finally{c.restore();if(lite)NOGLOW=false}}}   /* below Ultra the hymn (one per tower) leaves out its soft glows */
const _ground=drawHordeGround;drawHordeGround=function(c,t){_ground(c,t);spellLayer(c,'ground')};
const _top=drawHordeTop;drawHordeTop=function(c,t){_top(c,t);spellLayer(c,'air');
  if(G.cast==='spA'||G.cast==='spB'){const sl=G.ss[G.cast==='spA'?0:1],s=sl&&SPELL_BY[sl.id];if(s&&s.aim!=='enemy'){const r=s.id==='gale'?90:s.id==='thorn'?70:40,q=s.aim==='road'?(s.id==='arms'?stakeSpot(G.ptr.x,G.ptr.y):spellRoad(G.ptr.x,G.ptr.y,90)):G.ptr,ok=!!q,x=q?q.x:G.ptr.x,y=q?q.y:G.ptr.y;
    c.save();c.fillStyle=ok?'rgba(255,230,150,.16)':'rgba(255,80,60,.14)';c.strokeStyle=ok?'rgba(255,240,190,.9)':'rgba(255,120,110,.9)';c.lineWidth=2;c.setLineDash([8,6]);c.lineDashOffset=-G.time*16;ell(c,x,y,r,r*.55);c.fill();c.stroke();c.restore()}}};
const _bossBar=drawBossBar;drawBossBar=function(c){if(G.spfx&&G.spfx.some(f=>f.screen)){c.save();c.setTransform(World.k,0,0,World.k,0,0);spellLayer(c,'screen');c.restore()}_bossBar(c)};

/* ---------- the omen ---------- */
const _startWave=startWave;startWave=function(){const w0=G.wave;_startWave.apply(this,arguments);if(G.wave!==w0&&G.omenAt&&G.omenAt.includes(G.wave)&&G.mode==='play'&&!G.over){G.omenK=G.omenAt.indexOf(G.wave);omenOpen()}};
/* the first omen offers three spells, a favored one among them; the second offers every spell held as its stronger II first, then new ones; the third only
   the held ones' II. Every omen also has Starfall's next rank as a card of its own (starUpOk), until it has had three */
function omenDeck(){const open=SPELLS.filter(s=>spellOpen(s)&&!(G.ss.some(sl=>sl&&sl.id===s.id&&(sl.rank>1||s.once))));if(!open.length)return[];
  const deck=G.omenK>0?open.filter(s=>G.ss.some(sl=>sl&&sl.id===s.id)).slice(0,2):[];if(G.omenK>1)return deck;
  const f=favs().filter(id=>open.some(s=>s.id===id)&&!deck.includes(SPELL_BY[id]));if(f.length&&deck.length<3)deck.push(SPELL_BY[f[Math.floor(rand()*f.length)]]);
  const rest=open.filter(s=>!deck.includes(s));while(deck.length<3&&rest.length)deck.push(rest.splice(Math.floor(rand()*rest.length),1)[0]);
  for(let i=deck.length-1;i>0;i--){const j=(rand()*(i+1))|0;const t=deck[i];deck[i]=deck[j];deck[j]=t}return deck}
const STAR_UP=[{n:'Starfall II',short:'Golden stars, twice as many, each a little weaker'},{n:'Starfall III',short:'Violet stars that leave starfire burning for 3 seconds'},{n:'Starfall IV',short:'Aurora stars, and a great comet falls first and stuns; recharges 20% sooner'}];
const starUpOk=()=>!!(G.mod&&G.mod.spells)&&(G.starR|0)<3;
function starArt(cls){const s=document.querySelector('#sp0 .art svg');return `<span class="art${cls?' '+cls:''}" style="background:radial-gradient(circle at 40% 30%,#8fd3ff,#243a8a 75%)">${s?s.outerHTML:''}<i class="cd"></i></span>`}
function starUp(){G.starR=Math.min(3,(G.starR|0)+1);G.sp[0]=0;omenClose()}
function omenOpen(){const deck=omenDeck();if(!deck.length&&!starUpOk())return;G.omenOn=true;G.cast=false;UI.closeMenu&&UI.closeMenu();SFX.chime&&SFX.chime();omenShow(deck)}
function omenShow(deck){let o=document.getElementById('omen');if(!o){o=document.createElement('div');o.id='omen';document.getElementById('hud').parentNode.appendChild(o)}o.hidden=false;
  o.innerHTML=`<div class="om"><h2>${DEAD?'A sign in the blood':'An omen in the sky'}</h2><p>${G.omenK>1?'Make your magic stronger.':G.omenK>0&&G.ss.some(Boolean)?'Make a spell you hold stronger, or take a new one.':'Choose one. It stays with you for this road.'}</p><div class="cards"></div><div class="row"></div></div>`;
  const cards=o.querySelector('.cards'),row=o.querySelector('.row');
  for(const s of deck){const held=G.ss.find(sl=>sl&&sl.id===s.id),b=document.createElement('button');b.className='oc';
    b.innerHTML=`${spellArt(s.id,'big')}<b>${SNM(s)}${held?' II':''}</b><span>${s.short}</span><i>${held?'Stronger':'New'}</i>`;b.onclick=()=>{SFX.click();omenPick(s)};cards.appendChild(b)}
  if(starUpOk()){const u=STAR_UP[G.starR|0],b=document.createElement('button');b.className='oc star';b.innerHTML=`${starArt('big')}<b>${u.n}</b><span>${u.short}</span><i>Stronger</i>`;b.onclick=()=>{SFX.click();starUp()};cards.appendChild(b)}
  if(G.redraw>0&&G.omenK<2){const r=document.createElement('button');r.className='btn ghost sm';r.textContent='Draw again (once a road)';r.onclick=()=>{SFX.click();omenRedraw()};row.appendChild(r)}}
function omenPick(s){const held=G.ss.findIndex(sl=>sl&&sl.id===s.id);
  if(held>=0){G.ss[held].rank=2;G.ss[held].cd=0;return omenClose()}
  const free=G.ss.findIndex(sl=>!sl);if(free>=0){G.ss[free]={id:s.id,rank:1,cd:0};return omenClose()}
  const o=document.getElementById('omen');o.innerHTML=`<div class="om"><h2>Your hands are full</h2><p>Which spell gives way to ${SNM(s)}?</p><div class="cards"></div><div class="row"></div></div>`;
  const cards=o.querySelector('.cards');G.ss.forEach((sl,i)=>{const h=SPELL_BY[sl.id],b=document.createElement('button');b.className='oc';b.innerHTML=`${spellArt(h.id,'big')}<b>${SNM(h)}${sl.rank>1?' II':''}</b><span>${h.short}</span><i>Give up</i>`;
    b.onclick=()=>{SFX.click();omenSwap(i,s)};cards.appendChild(b)});
  const k=document.createElement('button');k.className='btn ghost sm';k.textContent='Keep what I have';k.onclick=()=>{SFX.click();omenClose()};o.querySelector('.row').appendChild(k)}
function omenClose(){const o=document.getElementById('omen');if(o)o.hidden=true;G.omenOn=false;spellsHud();SFX.upgrade&&SFX.upgrade()}

/* a redraw and a swap are orders of the battle (0500-beats.js), so a replay or another player's device makes the same choice */
function omenRedraw(){G.redraw--;omenShow(omenDeck())}
function omenSwap(i,s){G.ss[i]={id:s.id,rank:1,cd:0};omenClose()}
/* ---------- the two buttons ---------- */
function spellTip(){const sl=G.ss&&G.ss[G.cast==='spA'?0:1],s=sl&&SPELL_BY[sl.id];if(!s)return '';return (s.aim==='enemy'?'Tap an enemy for the ':s.aim==='road'?'Pick a spot on the road for the ':'Pick a spot for the ')+SNM(s)+'. Press Esc to cancel.'}
function spellArt(id,cls){const c=SPELL_BG[id];return `<span class="art${cls?' '+cls:''}" style="background:radial-gradient(circle at 40% 30%,${c[0]},${c[1]} 75%)">${SPELL_ICON[id]}<i class="cd"></i></span>`}
function spellsHud(){const box=document.getElementById('sp1');if(!box||!G.ss)return;
  {const s0=document.getElementById('sp0'),R=G.starR|0;if(s0&&s0.dataset.r!==String(R)){s0.dataset.r=String(R);let em=s0.querySelector('em.rk');if(!R){if(em)em.remove()}else{if(!em){em=document.createElement('em');em.className='rk';s0.appendChild(em)}em.textContent=['','II','III','IV'][R]}}}document.getElementById('hud').style.setProperty('--spn',G.ss.filter(Boolean).length);
  for(let i=0;i<2;i++){const bid='sp'+(i+2);let b=document.getElementById(bid);if(!b){b=document.createElement('button');b.className='spell';b.id=bid;(i?document.getElementById('sp2'):box).after(b);
      b.onclick=()=>{const sl=G.ss[i];if(!sl||!G.mod.spells||sl.cd>0||G.omenOn){SFX.deny();return}const s=SPELL_BY[sl.id];SFX.click();UI.closeMenu&&UI.closeMenu();G.heroSel=false;
        if(s.aim==='none'){castSpell(i,0,0);spellsHud()}else{const key=i?'spB':'spA';G.cast=G.cast===key?false:key}}}
    const sl=G.ss[i];b.hidden=!sl;if(!sl)continue;const s=SPELL_BY[sl.id];
    if(b.dataset.k!==sl.id+sl.rank+(DEAD?'d':'')){b.dataset.k=sl.id+sl.rank+(DEAD?'d':'');b.innerHTML=spellArt(sl.id)+`<span class="secs"></span><span class="nm">${SNM(s)}</span>${sl.rank>1?'<em class="rk">II</em>':''}`;b.setAttribute('aria-label',SNM(s)+': '+s.short)}
    const ready=sl.cd<=0,used=sl.cd===Infinity;b.classList.toggle('ready',ready);b.classList.toggle('used',used);b.classList.toggle('armed',G.cast===(i?'spB':'spA'));b.classList.toggle('barred',!G.mod.spells);
    b.querySelector('.secs').textContent=ready||used?'':Math.ceil(sl.cd);const cd=b.querySelector('.cd');if(cd)cd.style.setProperty('--p',ready?'100%':used?'0%':(1-sl.cd/spellCdOf(sl))*100+'%')}}
setTimeout(()=>{const _tick=UI.tick;UI.tick=function(){_tick.apply(this,arguments);spellsHud()}},0);   /* UI is made later in the page */
document.addEventListener('keydown',ev=>{if(G.mode!=='play'||ev.repeat||G.paused)return;if(ev.key==='4'){const b=document.getElementById('sp2');b&&!b.hidden&&b.click()}else if(ev.key==='5'){const b=document.getElementById('sp3');b&&!b.hidden&&b.click()}});

/* ---------- the Loadout on the road's sheet: Hero, Towers, Spells in one box, Difficulty beside the tabs ---------- */
let LOTAB='hero';
function loadout(pk,pk2){const boxes=[...pk.children],hb=boxes[0],db=boxes[1],kb=pk2.firstElementChild;if(!hb||!db||!kb)return;
  const lo=document.createElement('div');lo.className='lo';const top=document.createElement('div');top.className='lotop';const tabs=document.createElement('div');tabs.className='lotabs';
  const body=document.createElement('div');body.className='lobody';
  const sb=document.createElement('div');sb.className='pk spl';sb.appendChild(Object.assign(document.createElement('span'),{className:'lbl',textContent:'Spells'}));
  const grid=document.createElement('div');grid.className='spg';const f=favs();
  for(const s of SPELLS){const op=spellOpenOut(s),on=f.includes(s.id),b=document.createElement('button');b.className='sp'+(on?' on':'')+(op?'':' lk');
    b.innerHTML=spellArt(s.id)+`<b>${op?SNM(s):'?'}</b>${on?'<em>★</em>':''}`;b.title=op?SNM(s):'Locked';
    b.onclick=()=>{if(!op){nopeLo(b);sx.innerHTML=`<b>${SNM(s)}</b>Win ${LN(LEVELS[s.open])} to open it`;return}SFX.click();let F=favs().filter(id=>id!==s.id);if(!on)F=F.concat(s.id).slice(-2);Save.data.favs=F;Save.store();LOTAB='spells';relo()};
    b.onmouseenter=()=>{if(op)sx.innerHTML=`<b>${SNM(s)}</b>${s.short}`};grid.appendChild(b)}
  sb.appendChild(grid);const sx=document.createElement('span');sx.className='hx';sx.innerHTML=`<b>${f.length?f.map(id=>SNM(SPELL_BY[id])).join(', '):'No favorites yet'}</b>Omens in battle offer three spells, twice a road; the second time, a spell you hold can grow stronger. Your two favorites are always among them. A third omen near the end only makes your magic stronger, and every omen can make Starfall stronger, three times at most.`;sb.appendChild(sx);
  const T=[['hero','Hero',hb,heroMini()],['towers','Towers',kb,kitMini()],['spells','Spells',sb,favMini()]];
  for(const [k,name,node,mini] of T){const b=document.createElement('button');b.className='lt'+(k===LOTAB?' on':'');b.innerHTML=`<span>${name}</span>`;b.appendChild(mini);b.onclick=()=>{SFX.click();LOTAB=k;for(const x of tabs.children)x.classList.toggle('on',x===b);body.innerHTML='';body.appendChild(node)};tabs.appendChild(b)}
  const dc=document.createElement('div');dc.className='lodiff';dc.appendChild(db.querySelector('.lbl'));dc.appendChild(db.querySelector('.seg'));
  top.appendChild(tabs);top.appendChild(dc);lo.appendChild(top);lo.appendChild(body);body.appendChild(T.find(x=>x[0]===LOTAB)[2]);
  pk.innerHTML='';pk.appendChild(lo);pk2.innerHTML='';pk2.hidden=true;
  function relo(){(window.__stageAgain||(()=>{}))()}}
function nopeLo(b){b.classList.remove('nope');void b.offsetWidth;b.classList.add('nope');SFX.deny()}
function heroMini(){const s=document.createElement('i');s.className='mini';s.appendChild(heroPortrait(Save.data.hero,26));return s}
function kitMini(){const s=document.createElement('i');s.className='mini';applyKit();for(const k of ORDER)s.appendChild(towerIcon(k,1,22));return s}
function favMini(){const s=document.createElement('i');s.className='mini';const f=favs();if(!f.length)s.innerHTML='<small>none</small>';for(const id of f)s.insertAdjacentHTML('beforeend',spellArt(id,'xs'));return s}

/* ---------- the Almanac's Spells ---------- */
function spellPage(R,id){const s=SPELL_BY[id];R.insertAdjacentHTML('beforeend',`<div class="big spbig">${spellArt(id,'huge')}</div>`);
  const h=document.createElement('h3');h.textContent=SNM(s);R.appendChild(h);const r=document.createElement('div');r.className='role';r.textContent=s.role;R.appendChild(r);
  const p=document.createElement('p');p.textContent=s.text;R.appendChild(p);
  const ul=document.createElement('ul');ul.className='chips';ul.innerHTML=s.once?'<li>once a road</li>':`<li>recharges in ${s.cd} seconds</li>`;ul.insertAdjacentHTML('beforeend','<li>II: 30% stronger, recharges 20% sooner</li>');R.appendChild(ul);
  const d=document.createElement('div');d.className='beat';d.innerHTML=`<b>${DEAD?'In this world.':'In the dead world: '+s.dname+'.'}</b> ${s.dtext}`;R.appendChild(d);
  const n=document.createElement('p');n.className='lead';n.style.marginTop='14px';n.textContent=s.open<0?'Open from the first road. Spells come from omens in battle: twice a road the sky offers three, and you keep one.':'Opens when '+LN(LEVELS[s.open])+' is won. Spells come from omens in battle: twice a road the sky offers three, and you keep one.';R.appendChild(n)}
function spellLocked(R,id){const s=SPELL_BY[id];R.insertAdjacentHTML('beforeend',`<div class="big spbig sil">${spellArt(id,'huge')}</div>`);const h=document.createElement('h3');h.textContent='A spell not yet opened';R.appendChild(h);
  const p=document.createElement('p');p.textContent='Win '+LN(LEVELS[s.open])+' and it joins the omens.';R.appendChild(p)}

/* ---------- the benchmark casts them too (two a shot, every spell over a run) ---------- */
function benchSpells(i,h){const a=SPELLS[(i*2)%SPELLS.length],b=SPELLS[(i*2+1)%SPELLS.length];G.ss=[{id:a.id,rank:1,cd:0},{id:b.id,rank:1,cd:0}];
  [a,b].forEach((s,j)=>{const p=h[(j+1)%h.length]||h[0];if(s.id==='phoenix'&&!G.lost)return;try{castSpell(j,p.x,p.y)}catch(er){}})}

/* the sandbox's Spells panel (05-ui.js): tap a spell for I, again for II, again to let it go (two at most; a third takes the place of the older) */
function sbSpell(id){const i=G.ss.findIndex(q=>q&&q.id===id);if(i>=0){if(G.ss[i].rank<2&&!SPELL_BY[id].once)G.ss[i].rank=2;else G.ss[i]=null}else{let j=G.ss.findIndex(q=>!q);if(j<0){j=G.sbSlot|0;G.sbSlot=1-j}G.ss[j]={id,rank:1,cd:0}}spellsHud()}
const SPELL_CSS=`#sbPop .sbS{position:relative}#sbPop .sbS .art{display:grid;place-items:center;width:38px;height:38px;border-radius:50%;border:2px solid var(--brass);overflow:hidden}#sbPop .sbS .art svg{width:66%;height:66%}#sbPop .sbS .cd{display:none}
#sbPop .sbS .rk{position:absolute;right:-5px;top:-6px;font-style:normal;font:800 12px/1 var(--ui);color:#2b2130;background:#ffe08a;border:2px solid #2b2130;border-radius:7px;padding:1px 4px}#sbPop .on{box-shadow:0 0 0 3px #ffe08a}#sbPop .sbHint{flex-basis:100%;text-align:right;color:#cfd4f0;font-size:13px}
#omen{position:absolute;inset:0;z-index:40;display:grid;place-items:center;background:radial-gradient(ellipse at 50% 45%,rgba(10,12,30,.35),rgba(10,12,30,.78))}
#omen .om{display:grid;justify-items:center;gap:14px;width:min(980px,92%)}
#omen h2{margin:0;font:400 54px/1 var(--display);color:#ffe08a;text-shadow:0 3px 0 #000}
#omen p{margin:-4px 0 0;font-size:20px;font-weight:700;color:#e9e2cf;text-shadow:0 1px 0 #000}
#omen .cards{display:flex;gap:22px;justify-content:center;width:100%}
#omen .oc{flex:1 1 0;max-width:280px;display:grid;justify-items:center;gap:8px;padding:18px 14px 16px;border-radius:16px;border:3px solid var(--brass);background:linear-gradient(#26304d,#1a2138);color:#d8dcf2;cursor:pointer;box-shadow:0 6px 0 rgba(0,0,0,.45);font:inherit}
#omen .oc:hover,#omen .oc:focus-visible{border-color:#fff;transform:translateY(-4px);outline:none}
#omen .oc.star{border-color:#8fd3ff;background:linear-gradient(#22345a,#16203e)}
#omen .oc b{font:400 30px/1 var(--display);color:#ffe08a}#omen .oc span{font-size:17px;font-weight:600;line-height:1.3;text-align:center}
#omen .oc i{font-style:normal;font-size:14px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#a8ec7f}
#omen .row{display:flex;gap:12px}
.art.big{width:96px!important;height:96px!important}.art.big svg{width:58px;height:58px}
.art.huge{width:150px!important;height:150px!important;margin:10px}.art.huge svg{width:92px;height:92px}
.art.xs{width:26px!important;height:26px!important;border-width:2px!important;display:inline-grid!important}.art.xs svg{width:16px;height:16px}
#omen .art,.lo .art,.bookR .art,.ent .art{position:relative;display:grid;place-items:center;width:66px;height:66px;border-radius:50%;border:3px solid var(--brass);box-shadow:0 4px 0 rgba(0,0,0,.4),inset 0 0 0 3px rgba(0,0,0,.25);overflow:hidden}
.lo .art svg,.ent .art svg{width:60%;height:60%}#omen .art .cd,.lo .art .cd,.bookR .art .cd,.ent .art .cd{display:none}
.spell .rk{position:absolute;right:8px;top:-4px;font-style:normal;font:800 15px/1 var(--ui);color:#2b2130;background:#ffe08a;border:2px solid #2b2130;border-radius:8px;padding:2px 5px}
.spell.used .art{filter:grayscale(1) brightness(.5)}
.lo{grid-column:1/-1;display:grid;gap:10px;padding:12px 16px 14px;border-radius:14px;background:#161a31;border:2px solid #333a6c}
.lotop{display:flex;gap:12px;align-items:center;flex-wrap:wrap}.lotabs{display:flex;gap:8px}
.lt{display:flex;align-items:center;gap:7px;padding:4px 10px 4px 12px;border-radius:11px;border:2px solid #333a6c;background:#1f2548;color:#cfd4f0;font:800 16px/1 var(--ui);cursor:pointer;white-space:nowrap}
.lotop{flex-wrap:nowrap!important}.lobody .pk>.lbl{display:none}
.lt.on{border-color:var(--brass);background:#2a3160;color:#ffe08a}.lt .mini{display:flex;gap:2px;align-items:center}.lt .mini canvas{border-radius:6px}.lt .mini small{font-size:12px;color:var(--mist)}
.lodiff{margin-left:auto;display:flex;align-items:center;gap:8px}.lodiff .lbl{font-weight:800;color:#cfd4f0}
.lobody{min-height:96px;display:flex;align-items:center}.lobody>.pk{background:none!important;border:0!important;padding:0!important;flex:1}
.pk.spl{display:flex;align-items:center;gap:12px}.spg{display:flex;gap:8px;flex-wrap:wrap}
.spg{flex-wrap:nowrap!important;gap:4px!important}.spg .sp{position:relative;display:grid;justify-items:center;align-content:start;gap:3px;width:66px;height:88px;padding:5px 1px;border-radius:12px;border:2px solid transparent;background:none;color:#cfd4f0;cursor:pointer;font:700 11.5px/1.05 var(--ui)}
.spg .sp b{font-weight:700;text-align:center}
.spg .sp .art{width:44px;height:44px}.spg .sp.on{border-color:var(--brass);background:#2a3160}.spg .sp em{position:absolute;right:6px;top:2px;font-style:normal;color:#ffe08a;font-size:17px;text-shadow:0 1px 0 #000}
.spg .sp.lk .art{filter:grayscale(1) brightness(.4)}.spg .sp.nope{animation:nope .3s}
.pk.spl .hx{flex:1;min-width:150px;font-size:14px}
#hud #items{left:calc(284px + var(--spn,0) * 92px)!important}
.bookR .spbig{display:grid;place-items:center}.bookR .spbig.sil .art{filter:brightness(0) opacity(.5)}
.ent .art{width:44px;height:44px;margin:auto;border-width:2px}
body.dead .lo{background:#16070a;border-color:#5a1a20}body.dead .lt{background:#2a0e13;border-color:#5a1a20}body.dead .lt.on{border-color:#ff5a4a;color:#ff9b8c}
body.dead #omen h2{color:#ff5a4a}body.dead #omen .oc{background:linear-gradient(#2a0e13,#16070a);border-color:#8e1b1f}`;
(()=>{const st=document.createElement('style');st.textContent=SPELL_CSS;document.head.appendChild(st)})();

Lang.add(String.raw`
;; ---------- the new spells ----------
Thornbind
荆棘缚

Grave grip
坟手

Gale
狂风

Ash wind
灰风

War hymn
战歌

Dirge
挽歌

Wrath of the sky
天罚

Red thunder
血雷

Call to arms
征召

Grave levy
坟兵

Hourglass
沙漏

Stilled hour
凝滞之时

Doom mark
厄运印记

Death's seal
死亡封印

Phoenix ash
浴火重生

Wraith keep
亡魂之塔

Hold, tap a spot
定身，点地面

Push back, tap the road
击退，点路面

Every tower faster, at once
全塔加速，立即生效

Strike the strongest, at once
打最强的，立即生效

Block, tap the road
阻挡，点路面

Slow everything, at once
全场减速，立即生效

Boss killer, tap an enemy
打首领，点一个敌人

Bring a tower back, at once
让塔回来，立即生效

Thorns hold everyone on foot for 3 seconds
荆棘把地面的敌人缚住 3 秒

Blows everything near a spot back down the road
把一处附近的敌人沿路吹回去

Every tower shoots 40% faster for 8 seconds
所有塔 8 秒内攻速加快 40%

Lightning on the five toughest
雷电劈中最强的五个

Three militiamen hold the road for 20 seconds
三名民兵守住路面 20 秒

Every enemy at half speed for 6 seconds
全场敌人 6 秒内速度减半

One enemy takes double damage for 10 seconds
一个敌人 10 秒内受到双倍伤害

The last tower you lost rises again
你最后失去的塔重新立起

Thorns burst from the road: everyone on foot within 70 is held for 3 seconds (a boss for 1) and takes 10 a second. Flyers fly over it.
荆棘从路面破土而出：70 以内所有地面敌人被缚住 3 秒（首领 1 秒），每秒受 10 点伤害。飞行敌人不受影响。

Bone hands grab from the ground; whatever dies in their grip stays down.
白骨之手从地里抓出来；在它手里死掉的不会再爬起来。

A gust down the road: everything within 90 is blown 90 back the way it came; flyers 140 and dizzy for a second; a boss only 30.
一阵狂风沿路吹过：90 以内的敌人被沿来路吹回 90；飞行敌人吹回 140 并晕 1 秒；首领只退 30。

A howling wind of ash; a body about to get up is blown over and has to start again.
裹着骨灰的嚎风；正要爬起来的尸体被吹倒，得重新开始。

For 8 seconds every tower shoots 40% faster and the hero hits 25% harder.
8 秒内所有塔攻速加快 40%，英雄伤害提高 25%。

A funeral bell tolls; what falls while it tolls does not get up.
丧钟长鸣；钟声未停时倒下的，不会再爬起来。

Lightning strikes the five toughest enemies on the whole field for 140 each, flyers too. No aiming: it finds the Brutes, the trolls, the boss.
闪电劈中全场最强的五个敌人，各 140 伤害，飞行的也算。不用瞄准：它自己找蛮兵、巨魔和首领。

Red lightning that burns: what it kills does not get up.
会燃烧的红色闪电：被它劈死的不会爬起来。

Three militiamen spring up on the road for 20 seconds. Each holds one enemy and fights (150 health).
路上冒出三名民兵，存在 20 秒。每人挡住一个敌人并作战（150 生命）。

Three skeletons climb out of the road.
三具骷髅从路里爬出来。

For 6 seconds every enemy on the field moves and attacks at half speed. Your towers do not slow.
6 秒内全场敌人的移动和攻击都减半。你的塔不受影响。

The blood moon stops in the sky; the rings round the bodies stop closing.
血月停在天上；尸体周围正在合拢的圈也停下。

The marked enemy takes double damage from everything for 10 seconds. If it dies marked, the mark leaps to the toughest enemy within 150.
被标记的敌人 10 秒内受到的所有伤害翻倍。如果它在标记期间死了，印记会跳到 150 以内最强的敌人身上。

A sealed body never gets up, a boss included.
被封印的尸体永远爬不起来，首领也一样。

The last tower you lost in this battle rises from its rubble at its level, with half health. Once a road.
这场战斗里最后倒下的那座塔从废墟中按原等级重新立起，带一半生命。每条路一次。

There is no repair in the dead world: the lost tower comes back as a ghost of itself for 25 seconds, then falls again.
亡者世界不能修复：倒下的塔以亡魂的样子回来 25 秒，然后再次倒下。

An omen in the sky
天降征兆

A sign in the blood
血中之兆

Choose one. It stays with you for this road.
选一个。本条路一直归你。

Make a spell you hold stronger, or take a new one.
把手上的法术变强，或者换一个新的。

Draw again (once a road)
重新抽一次（每条路一次）

Stronger
强化

New
新

Your hands are full
你手上已经满了

Give up
放弃

Keep what I have
保留现有的

Spells
法术

Loadout
出征配置

No favorites yet
还没有偏爱的法术

Omens in battle offer three spells, twice a road; the second time, a spell you hold can grow stronger. Your two favorites are always among them. A third omen near the end only makes your magic stronger, and every omen can make Starfall stronger, three times at most.
战斗中的征兆每条路出现两次，每次给出三个法术；第二次可以把已有的法术变强。你偏爱的两个总会在其中。路的尽头还有第三次征兆，只能让你的法术变强；每次征兆都可以强化星落，最多三次。

Locked
未解锁

none
无

Only on the road
只能放在路上

Only on open road
只能放在空出的路上

Nothing to strike
没有可劈的目标

Tap an enemy
点一个敌人

No tower has fallen
还没有塔倒下

Its ground is taken
那块地已被占用

The levy goes home
民兵回家了

Back into the ground
回到土里去了

Militia standard
民兵旗

Bone standard
骨旗

once a road
每条路一次

A spell not yet opened
尚未开放的法术

Open from the first road. Spells come from omens in battle: twice a road the sky offers three, and you keep one.
从第一条路起开放。法术来自战斗中的征兆：每条路两次，天上给出三个，你留下一个。

Tap an enemy for the {}.
点一个敌人，施放{}。

Pick a spot on the road for the {}.
在路上为{}选一个位置。

{} II
{} II

Which spell gives way to {}?
哪个法术给{}让位？

In the dead world: {}.
在亡者世界：{}。

In this world.
在这个世界。

Opens when {} is won.
赢下{}后开放。

Open from the first road.
从第一条路起开放。

Spells come from omens in battle: twice a road the sky offers three, and you keep one.
法术来自战斗中的征兆：每条路两次，天上给出三个，你留下一个。

recharges in 40 seconds
冷却 40 秒

II: 30% stronger, recharges 20% sooner
II 级：强 30%，冷却快 20%

;; ---------- Starfall's ranks from omens ----------
{} III
{} III

{} IV
{} IV

Make your magic stronger.
让你的法术更强。

{} I
{} I

Tap a spell: I, again for II, again to let it go (two at most). Starfall: pick its level.
点一个法术：第一次为 I 级，再点为 II 级，再点取消（最多两个）。星落：选它的等级。

Golden stars, twice as many, each a little weaker
金色的星星，数量翻倍，每颗稍弱一些

Violet stars that leave starfire burning for 3 seconds
紫色的星星，落地处燃起星火，持续 3 秒

Aurora stars, and a great comet falls first and stuns; recharges 20% sooner
极光色的星星，并先落下一颗巨大的彗星击晕敌人；冷却快 20%

Starfall rank 1
星落等级 1
`);
