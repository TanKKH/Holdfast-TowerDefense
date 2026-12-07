/* ================= the road landmarks: talents and a power =================
   Each road's own tower (Hunter's hide, Mire lantern, Sun obelisk, Rime spire, Magma font) is drawn 1.35 times larger (LMS), and in battle its ring shows
   the next talent rank: two tiles, pick one (rank I 90 gold, II 140, III 220); each changes how it works (t.tal, e.g. ['a','b']). A round button below the
   ring is its power, ready again after its own time (t.pwCd). The look of a talent and of the power is the art's (st.tal, st.pw: 0469-towerart.js).
   Talents change numbers through the tower's own copy of its table (lmDef) and behaviour through hooks after its tick, on its shots (p.src) and on hurt. */
const LMS=1.35,LM_COST=[90,140,220];
const LM={
  hide:{power:{name:'Mark the prey',text:'The hunter stands and looses four bolts in quick succession at the toughest enemy in reach, flyers too.',cd:30},
    tal:[[{name:'Broadheads',text:'Each bolt goes on through and hits the two enemies behind its target.'},{name:'Snare bolts',text:'The bolt pins its target to the ground for 1.5 seconds.'}],
         [{name:'Hawk',text:'A hawk hunts from the hide: every 1.2 seconds it dives at a flyer in reach for 20.'},{name:'Trophy hunter',text:'Whatever the hide kills pays 60% more gold.'}],
         [{name:'Deadeye',text:'Every third bolt strikes for three times as much.'},{name:'Hunting party',text:'A second hunter joins: bolts come twice as often.'}]]},
  lantern:{power:{name:"Will-o'-wisps",text:'For 4 seconds the wisps lead everything in its light back the way it came.',cd:35},
    tal:[[{name:'Bog grip',text:'Its light slows by 55% instead of 35%.'},{name:'Wide glow',text:'Its light reaches 35% farther.'}],
         [{name:'Rot',text:'Enemies below half health in its light take twice the harm.'},{name:'Ghost light',text:'Towers in its light shoot 15% faster.'}],
         [{name:'Swallowed',text:'An enemy in its light below 8% health is pulled under the bog (not a boss).'},{name:'Spore drift',text:'Whoever leaves its light stays sick for 3 seconds: slowed and still losing health.'}]]},
  obelisk:{power:{name:'Solar flare',text:'For 3 seconds the eye blazes and burns every enemy in reach at once.',cd:40},
    tal:[[{name:'Prism',text:'The beam splits: a second enemy burns at 60%.'},{name:'Focus',text:'The longer the beam stays on one enemy, the hotter it burns: up to twice as hot after 3 seconds.'}],
         [{name:'Sunstroke',text:'Whoever the beam holds walks 30% slower.'},{name:'Scorch',text:'Whoever the beam touched burns on for 2 seconds after.'}],
         [{name:'Noon',text:'Every 15 seconds a pillar of sun falls on the toughest enemy in reach for 300.'},{name:'Gilded',text:'Whatever the beam kills pays double gold.'}]]},
  spire:{power:{name:'Glacier wall',text:'A wall of ice rises on the road ahead of the lead enemy and holds everyone on foot for 8 seconds, or until it is broken.',cd:35},
    tal:[[{name:'Deep freeze',text:'It freezes for 2.5 seconds instead of 1.5.'},{name:'Shatter',text:'Frozen enemies take 50% more damage from everything.'}],
         [{name:'Wider nova',text:'The freeze reaches half as far again around its target.'},{name:'Rime armor',text:'Towers within 150 of the spire take 25% less damage.'}],
         [{name:'Avalanche',text:'Every fourth bolt is a blizzard: everything within 90 of the target is frozen and takes 60.'},{name:'Ice shards',text:'A frozen enemy that dies bursts and freezes those beside it for a second.'}]]},
  font:{power:{name:'Eruption',text:'The vent erupts: six globs of lava rain on the thickest crowd in reach.',cd:35},
    tal:[[{name:'Twin glob',text:'Two globs a shot, each a little lighter.'},{name:'Molten',text:'The ground it sets burning burns twice as long.'}],
         [{name:'Magma pool',text:'Where a glob lands, the ground slows by 40% for 3 seconds.'},{name:'Obsidian',text:'Its globs ignore armor.'}],
         [{name:'Lava flow',text:'Each glob leaves a stream of lava that runs on down the road.'},{name:'Living vent',text:'It throws a third more often.'}]]}};
const isLM=t=>!!(t&&LM[t.type]);
const TWIN_GLOB={dmg:.6,r:1.15};
const lmHas=(t,r,c)=>!!(t&&t.tal&&t.tal[r]===c);
const lmNear=(type,r,c,x,y,rad)=>G.towers.some(t=>t.type===type&&!t.dead&&lmHas(t,r,c)&&d2(t.x,t.y,x,y)<(rad||reach(t))**2);
/* drawn larger: the table's heights grow with them (the bars and the menu sit above) */
for(const k in LM){const D=TOWERS[k];D.top=D.top.map(v=>Math.round(v*LMS))}

/* a landmark's own copy of its table, with the talents' numbers */
function lmDef(t){const B=TOWERS[t.type],D=Object.assign({},B),mul=(k,f)=>{D[k]=B[k].map(v=>v*f)};
  if(t.type==='hide'&&lmHas(t,2,'b'))mul('rate',.5);
  if(t.type==='lantern'&&lmHas(t,0,'b'))mul('range',1.35);
  if(t.type==='font'&&lmHas(t,2,'b'))mul('rate',.66);
  t.def=D}
function buyTalent(t,c){const r=(t.tal||[]).length;if(r>=3||G.gold<LM_COST[r])return false;G.gold-=LM_COST[r];t.spent+=LM_COST[r];t.tal=(t.tal||[]).concat(c);lmDef(t);t.pop=1;
  SFX.upgrade();fx({k:'ring',x:t.x,y:t.y-4,r0:10,r1:80,life:.5,col:'255,224,138',lw:4});for(let i=0;i<18;i++)part(t.x+rand(-26,26),t.y-rand(0,t.def.top[0]),rand(-30,30),rand(-90,-30),rand(.5,1),rand(3,5),'#ffe08a','star');
  text(LM[t.type].tal[r][c==='a'?0:1].name,t.x,t.y-t.def.top[0]-14,'#ffe08a',17);return true}

/* building one: larger, no talents yet, the power ready after a short while */
const _buildTower=buildTower;buildTower=function(plot,type,free){const t=_buildTower(plot,type,free);if(LM[type]){t.lms=LMS;t.tal=[];t.pwCd=8;t.pwT=0;t.pw=0;t.shotN=0}return t};

/* ---------- the powers ---------- */
function lmPower(t){if(!isLM(t)||t.pwCd>0||t.buildT<1)return false;const R=reach(t),hm=G.L.hpMul||1,inR=G.enemies.filter(e=>!e.dead&&!e.pre&&!e.under&&d2(e.x,e.y,t.x,t.y)<R*R);
  if(t.type==='spire'){const lead=inR.filter(e=>!e.def.fly).sort((a,b)=>b.d-a.d)[0];if(!lead){text('Nothing on the road',t.x,t.y-t.def.top[0]-10,'#ff9b8c',15);return false}
    pathAt(lead.path,Math.min(lead.path.len-LEAK-50,lead.d+46),TMP);const s=stakeSpot(TMP.x,TMP.y)||stakeSpot(lead.x,lead.y);if(!s){text('No room on the road',t.x,t.y-t.def.top[0]-10,'#ff9b8c',15);return false}
    const plot={x:s.x,y:s.y,special:null,tower:null,rubble:0,anchors:anchorsFor(G.L,s.x,s.y)},w=buildTower(plot,'icewall',true);w.spent=0;w.buildT=.6;w.q.hpf=1;SFX.freeze();
    for(let i=0;i<16;i++)part(s.x+rand(-30,30),s.y-rand(0,30),rand(-50,50),rand(-90,-20),rand(.5,.9),rand(3,5),'#dff6ff','star')}
  else if(!inR.length){text('Nothing in reach',t.x,t.y-t.def.top[0]-10,'#ff9b8c',15);return false}
  if(t.type==='hide'){const tg=inR.sort((a,b)=>b.hp-a.hp)[0];t.markQ={tg,n:4,t:0}}
  else if(t.type==='font'){let best=null,bn=-1;for(const e of inR){if(e.def.fly)continue;let n=0;for(const o of inR)if(d2(o.x,o.y,e.x,e.y)<70*70)n++;if(n>bn){bn=n;best=e}}
    if(best)for(let i=0;i<6;i++){const ax=best.x+rand(-60,60),ay=best.y+rand(-30,30);G.projs.push({k:'bomb',lava:true,x0:t.x,y0:t.y-30*LMS,x1:ax,y1:ay,dmg:TS(t,'dmg')*rally(t.x,t.y),r:TS(t,'splash'),fire:true,stun:0,slowK:false,t:-i*.12,dur:.95,h:150,x:t.x,y:t.y-30*LMS,px:t.x,py:t.y-30*LMS,src:t})}
    G.shake=Math.max(G.shake,.3);SFX.boom()}
  else if(t.type==='lantern'){SFX.chime()}else if(t.type==='obelisk'){SFX.star()}
  t.pwT=t.type==='lantern'?4:t.type==='obelisk'?3:t.type==='hide'?1:t.type==='spire'?1:1.2;t.pwCd=LM[t.type].power.cd;t.fire=1;return true}

/* ---------- each frame, after the tower's own tick ---------- */
const _updTower=updTower;updTower=function(t,dt){if(!isLM(t))return _updTower(t,dt);const n0=G.projs.length;_updTower(t,dt);if(t.dead)return;
  /* its own shots this frame: the Heart (0489b-kit.js) names itself as their source already, so a shot is skipped only when it is someone else's or the twin */
  for(let i=n0;i<G.projs.length;i++){const p=G.projs[i];if(p.twin||p.lmSeen||(p.src&&p.src!==t))continue;p.src=t;p.lmSeen=1;t.shotN=(t.shotN||0)+1;p.shotN=t.shotN;
    if(t.type==='spire'){if(lmHas(t,0,'a'))p.freeze=Math.max(p.freeze||0,2.5);if(lmHas(t,1,'a'))p.fr=(p.fr||46)*1.5}
    /* Twin glob: two globs a shot, each 60% of one and a little wider, landing apart */
    if(t.type==='font'&&lmHas(t,0,'a')){const r=p.r||60,sp=r*.6;p.dmg*=TWIN_GLOB.dmg;p.r=r*TWIN_GLOB.r;const q=Object.assign({},p,{x1:p.x1+rand(-sp,sp),y1:p.y1+rand(-sp*.5,sp*.5),t:p.t-.12,src:t,twin:true});G.projs.push(q)}}
  if(t.pwCd>0)t.pwCd-=dt;if(t.pwT>0)t.pwT-=dt;t.pw=t.pwT>0?1:Math.max(0,(t.pw||0)-dt*2);
  const R=reach(t),hm=G.L.hpMul||1,dmg=TS(t,'dmg');
  if(t.type==='hide'){const M=t.markQ;if(M){M.t-=dt;if(M.t<=0){if(M.tg.dead||M.n<=0)t.markQ=null;else{M.n--;M.t=.18;t.fire=1;SFX.shot('hide',t.x);const oy=t.y-41*LMS,tg=M.tg;t.aim=Math.atan2(aimY(tg)-oy,tg.x-t.x);
        G.projs.push({k:'arrow',x0:t.x,y0:oy,x1:tg.x,y1:aimY(tg),tgt:tg,dmg:dmg*rally(t.x,t.y),crit:true,quiet:true,burn:false,t:0,dur:clamp(Math.hypot(tg.x-t.x,tg.y-oy)/900,.1,.4),h:5,x:t.x,y:oy,px:t.x,py:oy,src:t,mark:true})}}}
    if(lmHas(t,1,'a')){t.hawkT=(t.hawkT||0)-dt;if(t.hawkT<=0){t.hawkT=1.2;const f=G.enemies.find(e=>!e.dead&&e.def.fly&&d2(e.x,e.y,t.x,t.y)<R*R);if(f){hurt(f,20*hm,'phys');for(let i=0;i<5;i++)part(f.x,f.y-46,rand(-40,40),rand(-50,10),rand(.4,.7),3,'#b5874a','dot')}}}}
  else if(t.type==='lantern'){for(const e of G.enemies){if(e.dead||e.pre)continue;const inside=d2(e.x,e.y,t.x,t.y)<R*R;
      if(inside){if(lmHas(t,0,'a')){e.slowF=Math.max(e.slowF,.55);e.slowT=Math.max(e.slowT,.3)}if(lmHas(t,1,'a')&&e.hp<e.maxHp*.5)hurt(e,dmg*dt,'true',true,'lantern');
        if(lmHas(t,2,'a')&&!e.def.boss&&e.hp<e.maxHp*.08){hurt(e,e.hp+1,'true',false,'gone');for(let i=0;i<8;i++)part(e.x+rand(-10,10),e.y,0,rand(-30,-10),rand(.4,.8),rand(3,6),'rgba(90,120,60,.7)','smoke')}
        if(lmHas(t,2,'b'))e.sporeT=3;
        if(t.pwT>0&&!e.def.boss){e.d=Math.max(0,e.d-55*dt);if(e.tower){if(e.slot>=0)e.tower.slots[e.slot]=null;e.tower=null;e.slot=-1;e.state='walk'}place(e);e.slowF=1;e.slowT=Math.max(e.slowT,.2)}}
      else if(e.sporeT>0){e.sporeT-=dt;hurt(e,dmg*dt,'true',true,'gas');e.slowF=Math.max(e.slowF,.2);e.slowT=Math.max(e.slowT,.2)}}}
  else if(t.type==='obelisk'){const tg=t.beam&&!t.beam.dead?t.beam:null;
    if(tg){t.focusT=t.focusE===tg?(t.focusT||0)+dt:0;t.focusE=tg;if(lmHas(t,0,'b'))hurt(tg,dmg*dt*Math.min(1,t.focusT/3),'true',true);
      if(lmHas(t,1,'a')){tg.slowF=Math.max(tg.slowF,.3);tg.slowT=Math.max(tg.slowT,.3)}if(lmHas(t,1,'b'))tg.burnT=Math.max(tg.burnT,2);if(lmHas(t,2,'b'))tg.gilt=G.time}
    t.beam2=null;if(lmHas(t,0,'a')&&tg){let b2=null,bd=-1;for(const e of G.enemies){if(e.dead||e===tg||e.pre||d2(e.x,e.y,t.x,t.y)>R*R)continue;if(e.d>bd){bd=e.d;b2=e}}if(b2){t.beam2=b2;hurt(b2,dmg*.6*dt,'true',true);b2.charT=G.time}}
    if(t.pwT>0){t.flare=[];for(const e of G.enemies){if(e.dead||e.pre||d2(e.x,e.y,t.x,t.y)>R*R)continue;t.flare.push(e);hurt(e,dmg*dt,'true',true);e.charT=G.time}}else t.flare=null;
    if(lmHas(t,2,'a')){t.noonT=(t.noonT==null?15:t.noonT)-dt;if(t.noonT<=0){const e=G.enemies.filter(o=>!o.dead&&!o.pre&&d2(o.x,o.y,t.x,t.y)<R*R).sort((a,b)=>b.hp-a.hp)[0];if(e){t.noonT=15;hurt(e,300*hm,'true',false,'fire');
        if(typeof spfx==='function')spfx({id:'wrath',x:e.x,y:e.def.fly?e.y-46:e.y,h:e.def.h,dur:.55,rank:2,sun:true});G.shake=Math.max(G.shake,.25);SFX.thunder()}else t.noonT=.5}}}
  else if(t.type==='font'){}
  else if(t.type==='spire'){}};
/* a landmark's shot landing */
const _updProj=updProj;updProj=function(p,dt){const r=_updProj(p,dt);if(!r&&p.src&&isLM(p.src))lmLand(p);return r};
function lmLand(p){const t=p.src,hm=G.L.hpMul||1;
  if(t.type==='hide'){const e=p.tgt;if(!e)return;if(lmHas(t,0,'a')){const behind=G.enemies.filter(o=>!o.dead&&o!==e&&!o.pre&&d2(o.x,o.y,e.x,e.y)<60*60).sort((a,b)=>d2(a.x,a.y,e.x,e.y)-d2(b.x,b.y,e.x,e.y)).slice(0,2);for(const o of behind)hurt(o,p.dmg*.7,'phys')}
    if(lmHas(t,0,'b')&&!e.dead&&typeof grip==='function')grip(e,e.def.boss?.5:1.5);
    if(lmHas(t,2,'a')&&p.shotN%3===0&&!e.dead){hurt(e,p.dmg*2,'phys');text('Deadeye',e.x,aimY(e)-14,'#ffd24d',15)}
    if(lmHas(t,1,'b')&&e.dead&&!e.trophy){e.trophy=1;const g=Math.round((e.def.gold||0)*.6);if(g){G.gold+=g;text('+'+g,e.x,aimY(e)-20,'#ffe08a',15);SFX.coin()}}}
  else if(t.type==='font'){const x=p.x1,y=p.y1,r=p.r||60;
    if(lmHas(t,0,'b'))for(const f of G.fx)if(f.k==='fire'&&Math.abs(f.x-x)<4&&Math.abs(f.y-y)<4&&!f.molten){f.molten=1;f.life*=2;f.max*=2}
    if(lmHas(t,1,'a'))G.zones&&G.zones.push({k:'pool',x,y,r:r*.9,t:0,dur:3});
    if(lmHas(t,1,'b'))for(const e of G.enemies)if(!e.dead&&!e.def.fly&&d2(e.x,e.y,x,y)<r*r)hurt(e,p.dmg*(e.def.armor||0),'true',true);
    if(lmHas(t,2,'a')){const q=typeof spellRoad==='function'?spellRoad(x,y,60):null;if(q&&G.zones)G.zones.push({k:'flow',path:q.path,d:q.d,t:0,dur:2.2,x:q.x,y:q.y})}}
  else if(t.type==='spire'){const e=p.tgt;if(lmHas(t,2,'a')&&p.shotN%4===0&&e){for(const o of G.enemies)if(!o.dead&&d2(o.x,o.y,e.x,e.y)<90*90){o.stunT=Math.max(o.stunT,o.def.boss?.6:1.5);o.frozen=true;hurt(o,60*hm,'magic',true,'ice')}
      fx({k:'ring',x:e.x,y:e.y,r0:10,r1:90,life:.5,col:'200,240,255',lw:6});text('Avalanche',e.x,e.y-50,'#dff6ff',16);SFX.freeze()}}}
/* zones of the font's talents: a slowing pool, a running stream of lava */
const _update2=update;update=function(dt){_update2(dt);if(!G.zones||G.omenOn)return;for(let i=G.zones.length-1;i>=0;i--){const z=G.zones[i];
  if(z.k==='pool'){z.t+=dt;for(const e of G.enemies)if(!e.dead&&!e.def.fly&&d2(e.x,e.y,z.x,z.y)<z.r*z.r){e.slowF=Math.max(e.slowF,.4);e.slowT=Math.max(e.slowT,.3)}if(z.t>=z.dur)G.zones.splice(i,1)}
  else if(z.k==='flow'){z.t+=dt;z.d=Math.min(z.path.len-LEAK-10,z.d+48*dt);pathAt(z.path,z.d,TMP);z.x=TMP.x;z.y=TMP.y;for(const e of G.enemies)if(!e.dead&&!e.def.fly&&d2(e.x,e.y,z.x,z.y)<26*26){e.burnT=Math.max(e.burnT,1);e.charT=G.time}
    if(rand()<dt*14)part(z.x+rand(-6,6),z.y,rand(-10,10),rand(-30,-10),rand(.3,.6),rand(3,5),'#ff9a3c','dot');if(z.t>=z.dur)G.zones.splice(i,1)}}};
/* damage: Shatter (frozen take more), Rime armor (towers near take less), Ice shards (a frozen death bursts), Gilded (beam kills pay double) */
const _hurt2=hurt;hurt=function(e,amt,kind,q,how){if(!e||e.dead||!G.towers)return _hurt2(e,amt,kind,q,how);
  const fz=e.frozen&&e.stunT>0;if(fz&&lmNear('spire',0,'b',e.x,e.y,1e5))amt*=1.5;_hurt2(e,amt,kind,q,how);
  if(e.dead){if(fz&&lmNear('spire',2,'b',e.x,e.y,1e5)){for(const o of G.enemies)if(!o.dead&&d2(o.x,o.y,e.x,e.y)<50*50){o.stunT=Math.max(o.stunT,o.def.boss?.4:1);o.frozen=true}fx({k:'ring',x:e.x,y:e.y,r0:6,r1:50,life:.35,col:'200,240,255',lw:4})}
    if(e.gilt>0&&G.time-e.gilt<.2&&!e.giltPaid){e.giltPaid=1;const g=e.def.gold||0;if(g){G.gold+=g;text('+'+g,e.x,aimY(e)-20,'#ffe08a',15)}}}};
const _hurtTower=hurtTower;hurtTower=function(t,amt,src,kind){if(t&&!t.hero&&G.towers&&lmNear('spire',1,'b',t.x,t.y,150))amt*=.75;return _hurtTower(t,amt,src,kind)};
/* Ghost light: towers in a lantern's light are hastened, through the drum's own bonus */
const _drumAt2=drumAt;drumAt=function(x,y,key){let v=_drumAt2(x,y,key);if(key==='haste'&&G.towers&&G.towers.some(l=>l.type==='lantern'&&!l.dead&&lmHas(l,1,'b')&&d2(l.x,l.y,x,y)<reach(l)**2))v+=.15;return v};

/* the Glacier wall: a short-lived wall of ice across the road */
TOWERS.icewall={names:['Glacier wall'],dnames:['Wall of frozen bones'],role:'Holds the road for a little while',desc:'',up:[''],cost:[0],hp:[800],armor:[.3],block:[6],range:[0],dmg:[0],rate:[0],top:[46],max:1,temp:8};
TWIN_TICK.icewall=(t,dt)=>{t.q.hpf=t.hp/t.maxHp};
if(!TOWER_ART.icewall)TOWER_ART.icewall=function(c,l,st){for(let i=-2;i<=2;i++){rr(c,i*13-7,-30+Math.abs(i)*5,14,30-Math.abs(i)*5,3);fs(c,'#cfefff','#3a6a8a',1.6)}};
const _leave2=leaveTower;leaveTower=function(t){if(t.type==='icewall'){text(DEAD?'The bones thaw':'The wall melts',t.x,t.y-50,'#dff6ff',15);for(let i=0;i<12;i++)part(t.x+rand(-30,30),t.y-rand(0,30),rand(-40,40),rand(-60,-10),rand(.4,.8),rand(3,5),'#dff6ff','star');removeTower(t);return}return _leave2(t)};

/* ---------- drawn: the obelisk's extra beams (Prism, the flare); the stream of lava ---------- */
const _top2=drawHordeTop;drawHordeTop=function(c,t){_top2(c,t);
  for(const tw of G.towers){if(tw.type!=='obelisk'||tw.dead)continue;const x0=tw.x,y0=tw.y-57*LMS,ls=(tw.beam2?[tw.beam2]:[]).concat(tw.flare||[]);if(!ls.length)continue;
    c.save();c.lineCap='round';c.globalCompositeOperation='lighter';for(const e of ls){const y1=aimY(e);c.strokeStyle=DEAD?'rgba(255,60,50,.35)':'rgba(255,170,60,.35)';c.lineWidth=8+Math.sin(t*30)*2;c.beginPath();c.moveTo(x0,y0);c.lineTo(e.x,y1);c.stroke();
      c.strokeStyle=DEAD?'rgba(255,190,180,.9)':'rgba(255,240,180,.9)';c.lineWidth=2.4;c.stroke()}c.restore()}};
const _ground2=drawHordeGround;drawHordeGround=function(c,t){_ground2(c,t);if(!G.zones)return;
  for(const z of G.zones){if(z.k==='pool'){const a=Math.min(1,(z.dur-z.t)*2);c.fillStyle=DEAD?`rgba(120,10,20,${.35*a})`:`rgba(255,110,30,${.3*a})`;ell(c,z.x,z.y,z.r,z.r*.5);c.fill();c.fillStyle=`rgba(40,20,20,${.25*a})`;ell(c,z.x,z.y,z.r*.7,z.r*.32);c.fill()}
    else if(z.k==='flow'){const a=Math.min(1,(z.dur-z.t)*2);glow(c,z.x,z.y-2,26,DEAD?'255,50,40':'255,140,40',.8*a);c.fillStyle=DEAD?'#9a1a1a':'#ff8a2e';ell(c,z.x,z.y,14,6);c.fill();c.fillStyle='#ffd36b';ell(c,z.x-2,z.y-1,6,2.5);c.fill()}}};

/* ---------- the ring: the next rank's two talents above, the power below ---------- */
const lmBadge=(r,c)=>`<svg viewBox="0 0 52 52" width="52" height="52"><path d="M26 4l20 9v12c0 12-9 20-20 24C15 45 6 37 6 25V13z" fill="${c==='a'?'#3f6fb5':'#8a3a3a'}" stroke="#2b2130" stroke-width="2.4" stroke-linejoin="round"/><path d="M26 9l15 7v9c0 9-7 15-15 18-8-3-15-9-15-18v-9z" fill="none" stroke="#ffe08a" stroke-width="1.6" opacity=".7"/><text x="26" y="33" text-anchor="middle" font-family="Grenze Gotisch,serif" font-size="17" fill="#ffe08a">${['I','II','III'][r]}</text></svg>`;
const lmPowerIcon=k=>({hide:'<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="12" fill="none" stroke="#2b2130" stroke-width="5"/><circle cx="20" cy="20" r="12" fill="none" stroke="#ff8a7a" stroke-width="2.4"/><path d="M20 4v10M20 26v10M4 20h10M26 20h10" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>',
  lantern:'<svg viewBox="0 0 40 40"><circle cx="13" cy="24" r="6" fill="#c3ff91" stroke="#2b2130" stroke-width="2"/><circle cx="27" cy="14" r="5" fill="#e6ffcf" stroke="#2b2130" stroke-width="2"/><circle cx="28" cy="29" r="4" fill="#9fe36a" stroke="#2b2130" stroke-width="2"/></svg>',
  obelisk:'<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="8" fill="#ffd24d" stroke="#2b2130" stroke-width="2"/><path d="M20 3v7M20 30v7M3 20h7M30 20h7M8 8l5 5M27 27l5 5M32 8l-5 5M13 27l-5 5" stroke="#ffe08a" stroke-width="3" stroke-linecap="round"/></svg>',
  spire:'<svg viewBox="0 0 40 40"><path d="M5 32l6-14 6 6 4-12 5 9 4-5 5 16z" fill="#dff6ff" stroke="#2b2130" stroke-width="2" stroke-linejoin="round"/></svg>',
  font:'<svg viewBox="0 0 40 40"><path d="M8 34l6-12h12l6 12z" fill="#4a3540" stroke="#2b2130" stroke-width="2" stroke-linejoin="round"/><path d="M20 22c-6-6-4-12 0-18 4 6 6 12 0 18z" fill="#ff8a2e" stroke="#2b2130" stroke-width="2"/></svg>'})[k];
function landmarkMenu(t,M){const L=LM[t.type],r=(t.tal||[]).length;
  if(r<3){for(const [dx,c] of [[-1,'a'],[1,'b']]){const T=L.tal[r][c==='a'?0:1],p=M.onRing(dx<0?-124:-56),key='tal'+c,b=M.option(p[0],p[1],lmBadge(r,c),M.price(LM_COST[r]),0);b.dataset.cost=LM_COST[r];b.setAttribute('aria-label',T.name);
      b.onclick=()=>{SFX.click();if(G.pick===key){if(buyTalent(t,c))M.openTower(t);else M.nope(b);return}G.pick=key;M.mark(b);const can=G.gold>=LM_COST[r];
        M.info.innerHTML=`<h3>${T.name}</h3><div class="role">Talent, rank ${['I','II','III'][r]} of III: one of two</div><p>${T.text}</p>${lmTalList(t)}<p class="tip${can?'':' no'}">${can?'Tap again to take it':'Not enough gold yet'}</p>`;M.info.hidden=false}}}
  const pp=M.onRing(130),pb=M.option(pp[0],pp[1],lmPowerIcon(t.type),t.pwCd>0?Math.ceil(t.pwCd)+'s':'Ready',.09);pb.classList.add('round');pb.id='optPower';pb.setAttribute('aria-label',L.power.name);if(t.pwCd>0)pb.classList.add('off');
  pb.onclick=()=>{SFX.click();if(G.pick==='power'){if(lmPower(t))M.openTower(t);else M.nope(pb);return}G.pick='power';M.mark(pb);
    M.info.innerHTML=`<h3>${L.power.name}</h3><div class="role">Power, ready again ${L.power.cd} seconds after use</div><p>${L.power.text}</p><p class="tip${t.pwCd>0?' no':''}">${t.pwCd>0?'Ready in '+Math.ceil(t.pwCd)+' seconds':'Tap again to use it'}</p>`;M.info.hidden=false}}
function lmTalList(t){const L=LM[t.type];return (t.tal||[]).length?'<ul class="chips">'+t.tal.map((c,i)=>`<li>${['I','II','III'][i]}: <b>${L.tal[i][c==='a'?0:1].name}</b></li>`).join('')+'</ul>':''}
/* the power's countdown on its button while the ring is open */
setInterval(()=>{const b=document.getElementById('optPower'),t=G.sel&&G.sel.tower;if(!b||!isLM(t))return;const pr=b.querySelector('.pr');if(pr)pr.textContent=t.pwCd>0?Math.ceil(t.pwCd)+'s':'Ready';b.classList.toggle('off',t.pwCd>0)},250);

/* the Almanac: the power and the talents on the landmark's page */
function landmarkInfo(k){const L=LM[k],d=document.createElement('div');d.className='lmInfo';
  d.innerHTML=`<div class="beat"><b>Power: ${L.power.name}.</b> ${L.power.text} Ready again after ${L.power.cd} seconds.</div><h4>Talents, bought in battle: one of two at each rank</h4>`+
    L.tal.map((p,i)=>`<div class="lmr"><em>${['I','II','III'][i]} · ${LM_COST[i]} gold</em><div><b>${p[0].name}</b> ${p[0].text}</div><div><b>${p[1].name}</b> ${p[1].text}</div></div>`).join('');return d}

/* the benchmark: each road's landmark at full talents uses its power with the spells */
function benchLandmarks(){for(const t of G.towers)if(isLM(t)){if((t.tal||[]).length<3){t.tal=['a','b','a'];lmDef(t)}t.pwCd=0;try{lmPower(t)}catch(er){}}}

(()=>{const st=document.createElement('style');st.textContent=`.lmInfo h4{margin:14px 0 6px;font-size:19px;color:#ffe08a}.lmr{display:grid;grid-template-columns:110px 1fr 1fr;gap:10px;padding:8px 0;border-top:1px solid #333a6c;font-size:16px;line-height:1.3}.lmr em{font-style:normal;font-weight:800;color:var(--mist)}.lmr b{color:#ffe08a}
body.dead .lmr b,body.dead .lmInfo h4{color:#ff9b8c}`;document.head.appendChild(st)})();

Lang.add(String.raw`
;; ---------- the road landmarks ----------
Mark the prey
猎物标记

The hunter stands and looses four bolts in quick succession at the toughest enemy in reach, flyers too.
猎人起身，朝射程内最强的敌人连射四箭，飞行的也算。

Broadheads
宽刃箭

Each bolt goes on through and hits the two enemies behind its target.
每支箭都会穿过目标，再射中它身后的两个敌人。

Snare bolts
绊索箭

The bolt pins its target to the ground for 1.5 seconds.
箭把目标钉在地上 1.5 秒。

Hawk
猎鹰

A hawk hunts from the hide: every 1.2 seconds it dives at a flyer in reach for 20.
一只猎鹰从猎棚出击：每 1.2 秒俯冲射程内的一个飞行敌人，造成 20 伤害。

Trophy hunter
战利品猎人

Whatever the hide kills pays 60% more gold.
被猎棚杀死的敌人多给 60% 金币。

Deadeye
神射

Every third bolt strikes for three times as much.
每第三箭造成三倍伤害。

Hunting party
狩猎队

A second hunter joins: bolts come twice as often.
第二名猎人加入：射箭频率翻倍。

Will-o'-wisps
鬼火

For 4 seconds the wisps lead everything in its light back the way it came.
4 秒内，鬼火把光里的所有敌人沿来路引回去。

Bog grip
泥沼之握

Its light slows by 55% instead of 35%.
光里的减速从 35% 提高到 55%。

Wide glow
广照

Its light reaches 35% farther.
光照范围扩大 35%。

Rot
腐烂

Enemies below half health in its light take twice the harm.
光里生命低于一半的敌人受到双倍伤害。

Ghost light
幽光

Towers in its light shoot 15% faster.
光里的塔攻速加快 15%。

Swallowed
吞没

An enemy in its light below 8% health is pulled under the bog (not a boss).
光里生命低于 8% 的敌人会被拖进沼泽（首领除外）。

Spore drift
孢子飘散

Whoever leaves its light stays sick for 3 seconds: slowed and still losing health.
离开光的敌人还会病 3 秒：减速并持续掉血。

Solar flare
日耀

For 3 seconds the eye blazes and burns every enemy in reach at once.
3 秒内，眼睛炽燃，同时灼烧射程内的所有敌人。

Prism
棱镜

The beam splits: a second enemy burns at 60%.
光束分叉：第二个敌人受到 60% 的灼烧。

Focus
聚焦

The longer the beam stays on one enemy, the hotter it burns: up to twice as hot after 3 seconds.
光束在同一个敌人身上停得越久，烧得越狠：3 秒后最多翻倍。

Sunstroke
中暑

Whoever the beam holds walks 30% slower.
被光束锁定的敌人移动慢 30%。

Scorch
焦灼

Whoever the beam touched burns on for 2 seconds after.
被光束照过的敌人之后还会再烧 2 秒。

Noon
正午

Every 15 seconds a pillar of sun falls on the toughest enemy in reach for 300.
每 15 秒，一道日光柱落在射程内最强的敌人身上，造成 300 伤害。

Gilded
镀金

Whatever the beam kills pays double gold.
被光束杀死的敌人给双倍金币。

Glacier wall
冰川之墙

A wall of ice rises on the road ahead of the lead enemy and holds everyone on foot for 8 seconds, or until it is broken.
一道冰墙在领头敌人前方的路上升起，挡住所有地面敌人 8 秒，或直到被打碎。

Deep freeze
深冻

It freezes for 2.5 seconds instead of 1.5.
冰冻时间从 1.5 秒延长到 2.5 秒。

Shatter
碎冰

Frozen enemies take 50% more damage from everything.
被冻住的敌人受到的所有伤害提高 50%。

Wider nova
冰环扩散

The freeze reaches half as far again around its target.
目标周围的冰冻范围扩大一半。

Rime armor
霜甲

Towers within 150 of the spire take 25% less damage.
冰塔 150 以内的塔受到的伤害减少 25%。

Avalanche
雪崩

Every fourth bolt is a blizzard: everything within 90 of the target is frozen and takes 60.
每第四发是一场暴风雪：目标 90 以内的一切都被冻住并受到 60 伤害。

Ice shards
冰片

A frozen enemy that dies bursts and freezes those beside it for a second.
被冻住的敌人死去时会炸开，把身边的敌人冻住 1 秒。

Eruption
喷发

The vent erupts: six globs of lava rain on the thickest crowd in reach.
火山口喷发：六团熔岩落在射程内最密集的敌群上。

Twin glob
双团

Two globs a shot, each a little lighter.
每次投出两团，每团稍轻一些。

Molten
熔流

The ground it sets burning burns twice as long.
它点燃的地面燃烧时间加倍。

Magma pool
岩浆池

Where a glob lands, the ground slows by 40% for 3 seconds.
熔岩落下的地方，地面 3 秒内减速 40%。

Obsidian
黑曜石

Its globs ignore armor.
熔岩无视护甲。

Lava flow
熔岩流

Each glob leaves a stream of lava that runs on down the road.
每团熔岩都会留下一股沿路流下的岩浆。

Living vent
活火山口

It throws a third more often.
投掷频率提高三分之一。

Talent, rank I of III: one of two
天赋，第一阶（共三阶）：二选一

Talent, rank II of III: one of two
天赋，第二阶（共三阶）：二选一

Talent, rank III of III: one of two
天赋，第三阶（共三阶）：二选一

Tap again to take it
再点一次即可获得

Power, ready again 30 seconds after use
能力，使用后 30 秒可再次使用

Tap again to use it
再点一次即可使用

Ready in 12 seconds
12 秒后可用

Ready
就绪

Nothing in reach
射程内没有目标

Nothing on the road
路上没有目标

No room on the road
路上没有空位

Wall of frozen bones
冻骨之墙

The wall melts
冰墙融化了

The bones thaw
骨墙解冻了

Talents, bought in battle: one of two at each rank
天赋：在战斗中购买，每阶二选一

I · 90 gold
第一阶 · 90 金币

II · 140 gold
第二阶 · 140 金币

III · 220 gold
第三阶 · 220 金币

Power: {}.
能力：{}。

Ready again after 30 seconds.
30 秒后可再次使用。
`);
