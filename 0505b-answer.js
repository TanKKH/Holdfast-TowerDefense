/* ================= the answer: watch the road won, and take over when you like =================
   "Watch the answer" on the road sheet plays the real battle with the same bot that tests the roads, with a note on every move and a marker where the
   next tower goes; the player can take over at any moment and play on, and that battle gives no stars.
   How it plays: Veteran, no favors, Dame Aveline, the player's own kit (ansKit), and only the final forms a new player has by then (FORM_ROAD), so anyone
   can copy it. It starts from a seed of its own (ANSWER_SEED), and the bot acts at the start of a beat as orders do (applyQueued), so the battle on
   screen is the very battle the test ran: the same seed and the same moves make the same battle to the last digit (0500-beats.js).
   The plan (ansPlan) is read off the road: kill zones near the entry, the middle and the end of every way, each held from a wall site with the other
   roles round its gate (back sites and high ground first), then upgrades zone by zone. ANSWER_FIX[road] can change a plan by hand. In the battle the
   bot also repairs, casts Starfall on crowds, the Oath for a falling tower, Aveline's Shield slam in a crowd, and takes Starfall's next rank at every omen.
   For the tests: ansTest(li) plays a whole road with nothing drawn and returns the result. */
const ANSWER_SEED=[7101,7202,7303,7404,7505];
const ANS={pending:null,plan:null,i:0,omenT:0,last:null,lastT:0,log:[],self:false,took:false,cool:{}};
/* the save an answer battle is played from: a new player who has just won the roads before this one, on a clear day, with the kit the answer plays
   (see ansKit); a twin in the kit counts its road's Nightfall as won, since that is where it is won */
function ansSave(li,kit){const b=Save.blank(),st=b.stars.map((r,i)=>r.map((v,j)=>i<li&&j===0?1:0));kit=kit||ROLES.map(r=>r[0]);for(const k of kit)if(isTwin(k))st[TWIN_ROAD[k]][1]=1;
  return{hero:'warden',up:{},favs:[],kit:kit.slice(),inv:{},stars:st,legend:b.legend,dstars:b.dstars,dleg:b.dleg,dstars2:b.dstars2,dleg2:b.dleg2,side:{},sideAll:false,dead:0,world:0,tree:2,diff:1}}
const ansFormOk=(type,li)=>FORM_ROAD[type]==null||FORM_ROAD[type]<li;
/* ---------- the plan, read off the road ----------
   Written by role (ANS_ROLE: H holds, S shoots, B blasts, M is the magic, X the back line) with the towers the player has equipped (the road sheet's
   kit, ORDER), so the answer shows how to win with the player's own towers, twins too:
     every zone: its holder on a wall site (a Muster yard plants its flag at the zone's gate), then a shooter, the magic and the powder round it, then
       a second shooter and a second keg as the road goes on (ANSWER_FIX can change the recipe);
     the back line: a Tithe barn far from the road early (it pays every wave), or a Drum tower among the first zone's towers;
     the road's golden site: its ruin repaired before the first wave is out, its three talents bought as the gold allows, its power used on crowds;
     a toll site: its gate, raised twice; the road's engine (the Vale's barge, Frostfang's trebuchet): hired on a crowd when the gold is spare. */
const ANS_ROLE=['H','S','B','M','X'];
/* the five towers it plays: ANS.kit (the tests) or the build menu's (the player's kit, as UI.play made it) */
function ansKit(){const k=ANS.kit||ORDER,o={};ROLES.forEach((r,i)=>{o[ANS_ROLE[i]]=k[i]&&roleOf(k[i])===i?k[i]:r[0]});if(ANS.map)Object.assign(o,ANS.map);return o}
/* a twin that loses a road, or barely holds it, is played as its original there and the caption says so: Rocket carts cannot reach flyers,
   and with them the answer lost Frostfang and barely held the Dunes and the Caldera; with Roosts it holds all three with 20 lives */
const ANS_SWAP={dunes:{gallery:'roost'},frost:{gallery:'roost'},ash:{gallery:'roost'}};
const ANSWER_FIX={
  /* the Caldera: one zone where the ring begins, one where it ends and the lava's way joins it, one at its top; the Heart early */
  ash:{zones:[[0,.15],[0,.9],[0,.5],[1,.6]],special:0},
  /* Blackmire Fork: repairing the Mire lantern before the first wave starves the opening (four to six lives lost), so it waits for the fourth wave */
  fen:{special:3},
  /* the Cinder Dunes: Gloomwings in four waves and no final Kiln yet, so two shooters in every zone before the powder */
  dunes:{recipe:['S','S','M','B'],far:1.2},
  /* Frostfang: warg riders leap over the first wall that tries to hold them, so two walls a zone and the shooters first; the goat track over the frozen
     lake gets a zone of its own near each end, before the wargs take it */
  frost:{recipe:['S','S','M','B'],far:1.2,wall2:true,minorRecipe:['S','S'],minor:[.16,.58],minorW:0}};
function ansFlyers(L){for(const w of L.waves||[])for(const g of w){const D=ENEMIES[g[0]];if(D&&D.fly)return true}return false}
function ansFirstFly(L){const ws=L.waves||[];for(let i=0;i<ws.length;i++)for(const g of ws[i]){const D=ENEMIES[g[0]];if(D&&D.fly)return i}return 99}
/* how far from a zone's gate each tower should stand (its reach, less a margin) */
const ANS_R={bastion:120,muster:140,roost:185,gallery:235,kiln:165,flail:165,well:150,loom:170,farm:0,drum:170};
function ansPlan(li){const L=G.L,fx=ANSWER_FIX[L.id]||{},K=ansKit(),sw=ANS.map?{}:ANS_SWAP[L.id]||{};ANS.swapped=[];for(const r of ANS_ROLE)if(sw[K[r]]){ANS.swapped.push([K[r],sw[K[r]]]);K[r]=sw[K[r]]}const ways=L.P.map((p,i)=>({p,i,minor:!!(p.thin||p.lava)})),plots=G.plots,free=q=>!q.special&&!q.toll,used=new Set(),steps=[],nw=L.waves.length;
  const air=ansFlyers(L),kind=q=>siteKind(q)||'wall',T=r=>K[r]||r;
  /* the final form it takes: the road's own choice, else the one that reaches flyers where the army flies (the Fowler's Mortar, the Great ballista) */
  const brOf=k=>fx.br&&fx.br[k]||((k==='kiln'||k==='gallery')&&air?'b':'a');
  const gateOf=(q,w)=>q.anchors.filter(a=>a.path===w.p).sort((a,b)=>a.d-b.d)[0];
  /* zones: on every way, the wall site nearest each share of it (a goat track or the lava's way: fewer, ANSWER_FIX), and the gate (road point) it holds */
  const zones=[];
  const list=fx.zones?fx.zones.map(z=>({w:ways.find(w=>w.i===z[0]),f:z[1]})):null;
  for(const w of ways){const fr=list?list.filter(z=>z.w===w).map(z=>z.f):w.minor?(fx.minor||[.75]):(fx.fr||[.2,.5,.8]);let k=0;fr.forEach(f=>{const d=w.p.len*f;pathAt(w.p,d,TMP);const pt={x:TMP.x,y:TMP.y,d,path:w.p};
    let best=null,bs=1e9;for(const q of plots){if(!free(q)||used.has(q)||kind(q)!=='wall')continue;const a=gateOf(q,w);if(!a)continue;const s=Math.abs(a.d-d);if(s<bs&&s<130){bs=s;best={q,a}}}
    if(best)used.add(best.q);if(!best&&!plots.some(q=>free(q)&&!used.has(q)&&d2(q.x,q.y,pt.x,pt.y)<200*200))return;zones.push({w,f,k:k++,q:best&&best.q,a:best?best.a:pt,minor:w.minor})})}
  /* the first zone of every way before the first wave, the rest as the road goes on */
  const wOf=z=>z.k===0?(z.minor?Math.max(-1,Math.min(1,fx.minorW==null?0:fx.minorW)):-1):z.minor?Math.min(nw-2,(fx.minorW||0)+z.k*2):Math.min(nw-2,z.k===1?0:z.k*2-2);
  zones.sort((a,b)=>wOf(a)-wOf(b)||a.minor-b.minor||a.f-b.f||a.w.i-b.w.i);
  /* the free sites round a zone's gate within R, back sites and high ground first (walkers pass them by), the nearest first */
  const near=(z,R)=>plots.filter(q=>free(q)&&!used.has(q)&&d2(q.x,q.y,z.a.x,z.a.y)<R*R*(kind(q)==='hi'?1.3:1)).sort((a,b)=>(kind(a)==='wall')-(kind(b)==='wall')||d2(a.x,a.y,z.a.x,z.a.y)-d2(b.x,b.y,z.a.x,z.a.y));
  /* a shooter takes the farthest site it still reaches from (the near ones are kept for the powder and the magic), the others the nearest */
  const take=(z,r,w)=>{const t=T(r),R=ANS_R[t]||180,pk=l=>r==='S'?l.filter(q=>kind(q)!=='wall').sort((a,b)=>d2(b.x,b.y,z.a.x,z.a.y)-d2(a.x,a.y,z.a.x,z.a.y))[0]||l[0]:l[0];
    const q=pk(near(z,R))||fx.far&&pk(near(z,R*fx.far));if(!q)return null;used.add(q);steps.push({k:'b',t,x:q.x,y:q.y,w,z:z.n,r,ga:z.a});return q};
  const hold=(z,q,w)=>steps.push({k:'b',t:T('H'),x:q.x,y:q.y,w,z:z.n,r:'H',ga:z.a});
  zones.forEach((z,n)=>{z.n=n;const w=wOf(z);
    if(z.q)hold(z,z.q,w);
    if(fx.wall2&&z.q&&!z.minor){const q2=plots.filter(q=>free(q)&&!used.has(q)&&kind(q)==='wall'&&q.anchors.some(a=>a.path===z.w.p&&a.d>z.a.d)&&d2(q.x,q.y,z.a.x,z.a.y)<160*160).sort((a,b)=>d2(a.x,a.y,z.a.x,z.a.y)-d2(b.x,b.y,z.a.x,z.a.y))[0];if(q2){used.add(q2);hold(z,q2,w)}}
    if(n===0)steps.push({k:'h',x:z.a.x,y:z.a.y,w:-1,z:n,why:'hero'});
    for(const r of z.minor?(fx.minorRecipe||['S']):fx.recipe||['S','M','B'])take(z,r,w)});
  /* the back line: a Tithe barn where nothing reaches it once the second wave is on (it pays every wave; any sooner it starves the opening), or a Drum tower
     in the thick of the first zone */
  {const x=T('X'),z0=zones[0];if(x==='farm'&&fx.barn===false){}else if(x==='farm'){const reach=q=>{let n=0;for(const P of L.P)for(let i=0;i<P.pts.length;i+=4){const t=P.pts[i];if(d2(t[0],t[1],q.x,q.y)<170*170)n++}return n};
      const q=plots.filter(q=>free(q)&&!used.has(q)&&kind(q)!=='wall').sort((a,b)=>reach(a)-reach(b)||a.x-b.x)[0];if(q){used.add(q);steps.push({k:'b',t:'farm',x:q.x,y:q.y,w:1,z:-1,r:'X',why:'pay'});steps.push({k:'u',x:q.x,y:q.y,w:3,lv:2,z:-1,t:'farm'});if(ansFormOk('farm',li))steps.push({k:'u',x:q.x,y:q.y,w:5,lv:3,br:'a',z:-1,t:'farm'})}}
    else if(z0){const q=near(z0,ANS_R.drum)[0];if(q){used.add(q);steps.push({k:'b',t:x,x:q.x,y:q.y,w:0,z:0,r:'X'})}}}
  /* the road's golden site: its ruin repaired early (the Heart of the Mountain reaches the whole ring), then its talents */
  const gold=plots.find(q=>q.special&&!q.toll&&TOWERS[q.special]&&LM[q.special]);
  if(gold&&fx.special!==false){const w0=fx.special||0,at=steps.findIndex(s=>s.w>w0),st={k:'ruin',t:gold.special,x:gold.x,y:gold.y,w:w0,z:-1,why:'gold'};if(at<0)steps.push(st);else steps.splice(at,0,st);
    const tc=fx.tal||'aaa';for(let r=0;r<3;r++)steps.push({k:'tal',t:gold.special,x:gold.x,y:gold.y,w:w0+1+r*2,r,c:tc[r],z:-1})}
  /* a toll site on a way the army walks: its gate, raised as the road goes on */
  for(const q of plots){if(!q.toll||fx.toll===false)continue;steps.push({k:'b',t:'gate',x:q.x,y:q.y,w:0,z:-1,why:'toll'});steps.push({k:'u',x:q.x,y:q.y,w:2,lv:2,z:-1,t:'gate'});if(ansFormOk('gate',li))steps.push({k:'u',x:q.x,y:q.y,w:5,lv:3,br:'a',z:-1,t:'gate'})}
  /* then the second ring of every zone: another shooter and another keg */
  zones.forEach((z,n)=>{if(z.minor)return;const w=Math.max(0,wOf(z)+1);for(const r of fx.ring2||['S','B'])take(z,r,w)});
  /* upgrades zone by zone: the holder and the powder first, then the rest; the final forms a new player has by then */
  const ORDR=['H','B','S','M','X'];
  for(let n=0;n<zones.length;n++){const zs=steps.filter(s=>s.k==='b'&&s.z===n&&s.r),w=Math.max(0,wOf(zones[n])+2);
    for(const r of ORDR)for(const s of zs.filter(s=>s.r===r))steps.push({k:'u',x:s.x,y:s.y,w,lv:2,z:n,t:s.t})}
  for(let n=0;n<zones.length;n++){const zs=steps.filter(s=>s.k==='b'&&s.z===n&&s.r),w=Math.max(0,wOf(zones[n])+3);
    for(const r of ORDR)for(const s of zs.filter(s=>s.r===r))if(ansFormOk(s.t,li))steps.push({k:'u',x:s.x,y:s.y,w,lv:3,br:brOf(s.t),z:n,t:s.t})}
  /* the rest of the gold: every free site within reach of a zone, holders on wall sites now and then, the other four round, each raised after */
  const heavy=air&&L.waves.some(w=>w.some(g=>g[0]==='drake'))||fx.heavyAir,ROT=fx.rot||(heavy?['S','B','S','M']:['S','B','M','S']);
  const pick=(q,m)=>kind(q)==='wall'&&m%2===0?'H':ROT[m%ROT.length];
  const more=[];zones.forEach((z,n)=>{for(const q of near(z,200)){if(used.has(q))continue;used.add(q);const r=pick(q,more.length);more.push({k:'b',t:T(r),x:q.x,y:q.y,w:Math.max(0,wOf(z)+2),z:n,r,ga:z.a})}});
  steps.push(...more);for(const s of more)steps.push({k:'u',x:s.x,y:s.y,w:s.w,lv:2,z:s.z,t:s.t});for(const s of more)if(ansFormOk(s.t,li))steps.push({k:'u',x:s.x,y:s.y,w:s.w+1,lv:3,br:brOf(s.t),z:s.z,t:s.t});
  /* and then every other site that reaches enough road, the ones that reach most first */
  const reachOf=q=>{let n=0;for(const P of L.P)for(let i=0;i<P.pts.length;i+=4){const t=P.pts[i];if(d2(t[0],t[1],q.x,q.y)<190*190)n++}return n};
  const rest=plots.filter(q=>free(q)&&!used.has(q)).map(q=>({q,n:reachOf(q)})).filter(o=>o.n>=18).sort((a,b)=>b.n-a.n||a.q.x-b.q.x),late=Math.min(nw-2,Math.ceil(nw*.45));
  const roadNear=q=>{let b=null,bd=1e18;for(const P of L.P)for(let i=0;i<P.pts.length;i+=4){const t=P.pts[i],dd=d2(t[0],t[1],q.x,q.y);if(dd<bd){bd=dd;b={x:t[0],y:t[1]}}}return b};
  rest.forEach((o,m)=>{const q=o.q;used.add(q);const r=pick(q,m);steps.push({k:'b',t:T(r),x:q.x,y:q.y,w:late,z:-1,r,ga:roadNear(q)})});
  for(const o of rest){const q=o.q,s=steps.find(s=>s.k==='b'&&s.x===q.x&&s.y===q.y);steps.push({k:'u',x:q.x,y:q.y,w:late,lv:2,z:-1,t:s.t})}
  for(const o of rest){const q=o.q,s=steps.find(s=>s.k==='b'&&s.x===q.x&&s.y===q.y);if(ansFormOk(s.t,li))steps.push({k:'u',x:q.x,y:q.y,w:late+1,lv:3,br:brOf(s.t),z:-1,t:s.t})}
  /* steps run one at a time in order, so a step that waits for a later wave would hold up everything after it (the golden site's talents,
     the barn's and the toll gate's upgrades): each step is sorted in among the steps of its own wave, keeping the planned order */
  steps.forEach((s,i)=>s.o=i);steps.sort((a,b)=>Math.max(-1,a.w)-Math.max(-1,b.w)||a.o-b.o);
  if(fx.steps)fx.steps(steps,zones);
  return{zones,steps,kit:K}}
/* ---------- the captions ---------- */
const ANS_DO={bastion:'Stops them at its gate while the towers round it shoot.',muster:'Its men hold the road at the flag while the towers round it shoot.',
  roost:'Arrows at whatever the wall holds, on foot or in the air.',gallery:'Rockets from far off on the crowd the wall holds.',kiln:'Kegs on the crowd the wall holds.',
  flail:'A crack down the road under the crowd the wall holds.',well:'Mends the towers round it, and its bolts go through armor.',loom:'A hex on the toughest enemy in reach, flyers too.',
  farm:'Pays a purse every wave, where nothing on the road can reach it.',drum:'Every tower in earshot reloads faster and hits harder.',gate:'Everyone on foot stops and pays as they pass.'};
const ANS_WHY={gold:"The road's own tower, on its golden site: the masons repair its ruin.",hero:'Dame Aveline holds the road beside the first wall.'};
const ANS_SPOT={flower:'the wisp bloom',hive:'the hive',toad:'the toad',gas:'the bog gas',bell:'the avalanche bell',snowman:'the snowman',cactus:'the cactus bloom',worm:'the sandworm',vent:'the lava vent'};
const ANS_WHERE=['near the entry','in the middle of the road','near the gate','on the other road','farther on'];
function ansZoneWhere(z){if(!z)return LT('farther out');const f=z.f;return LT(f<.34?'near the entry':f<.67?'in the middle of the road':'near the gate')}
function ansStepText(s){const D=TOWERS[s.t],z=ANS.plan&&ANS.plan.zones[s.z],site=s.k==='b'?siteKind(ansPlot(s)):'';
  if(s.k==='h')return LT('Dame Aveline holds the road beside the first wall.');
  if(s.k==='ruin')return `${LT(NM(D,0))} · ${LT('Repair the ruin')} — ${LT(ANS_WHY.gold)}`;
  if(s.k==='tal'){const tl=LM[s.t]&&LM[s.t].tal[s.r][s.c==='b'?1:0];return `${LT(NM(D,0))} · ${LT('Talent')} ${['I','II','III'][s.r]}: ${tl?LT(tl.name)+' — '+LT(tl.text):''}`}
  if(s.k==='b')return `${LT(NM(D,0))} · ${s.t==='gate'?LT('on the toll site'):s.why==='pay'?LT('far from the road'):ansZoneWhere(z)}${site?' · '+LT(site==='back'?'back site':site==='hi'?'high ground':'wall site'):''} — ${LT(ANS_DO[s.t]||ANS_WHY[s.why]||'')}`;
  if(s.k==='u')return s.lv===3?`${LT(NM(D,0))} → ${LT(s.br==='b'?ALTN(D):NM(D,2))} · ${ansZoneWhere(z)}`:`${LT(NM(D,0))} → ${LT(NM(D,1))} · ${ansZoneWhere(z)}`;return''}
const ansPlot=s=>G.plots.find(q=>Math.abs(q.x-s.x)<2&&Math.abs(q.y-s.y)<2)||null;
function ansCost(s){const p=ansPlot(s);if(s.k==='b')return TOWERS[s.t].cost[0];if(s.k==='ruin')return p&&p.ruin&&!p.tower?ruCost(p):0;if(s.k==='tal')return LM_COST[s.r]||0;if(s.k==='u'){const t=p&&p.tower;return t?t.def.cost[t.lvl]:0}return 0}
/* ---------- the bot, at the start of a beat ---------- */
function ansOrder(o){ANS.self=true;try{return simOrder(o)}finally{ANS.self=false}}
function ansSay(s,col){ANS.last=s;ANS.lastT=G.time;ANS.lastCol=col||null}
function ansTick(){const P=ANS.plan;if(!P)return;
  if(G.omenOn){ANS.omenT+=SIM_DT;if(ANS.omenT>1.4){ANS.omenT=0;if(starUpOk()){ansOrder({k:'omenStar'});ansSay(LT('The omen: Starfall grows stronger.'))}else ansOrder({k:'omenKeep'})}return}
  if(SIM.tick%6)return;
  /* the plan, a step at a time, as the gold comes */
  for(let g=0;g<4&&ANS.i<P.steps.length;g++){const s=P.steps[ANS.i],p=ansPlot(s);if(G.wave<s.w&&!(G.wave<0&&s.w<=0))break;
    if(s.k==='h'){const h=G.hero;if(h&&!h.dead)ansOrder({k:'hero',x:s.x,y:s.y});ANS.i++;ansSay(ansStepText(s));continue}
    if(!p){ANS.i++;continue}
    if(s.k==='b'){if(p.tower){ANS.i++;continue}const c=TOWERS[s.t].cost[0];if(G.gold<c)break;const t=ansOrder({k:'build',p:G.plots.indexOf(p),t:s.t});
      /* a Muster yard plants its flag at the zone's gate */
      if(t){ansSay(ansStepText(s));if(t.type==='muster'&&s.ga)ansOrder({k:'rally',id:t.id,x:s.ga.x,y:s.ga.y})}ANS.i++;continue}
    /* the golden site: the masons repair its ruin; then its talents, one rank at a time */
    if(s.k==='ruin'){if(p.tower||!p.ruin||p.fix){ANS.i++;continue}const c=ruCost(p);if(G.gold<c)break;if(ansOrder({k:'ruin',p:G.plots.indexOf(p)}))ansSay(ansStepText(s));ANS.i++;continue}
    /* an order is carried out at the next beat, and the gold can be gone by then, which would stall the plan for the rest of the road:
       a rank or a level ordered before that never landed is ordered again, once a second */
    if(s.k==='tal'){const t=p.tower;if(p.fix)break;if(!t||t.dead||!isLM(t)||(t.tal||[]).length>s.r){ANS.i++;continue}if(t.buildT<1)break;const n=(t.tal||[]).length;
      if(n<s.r){if(SIM.tick-(ANS.reAt||-999)<60||G.gold<LM_COST[n])break;ANS.reAt=SIM.tick;ansOrder({k:'talent',id:t.id,c:((ANSWER_FIX[G.L.id]||{}).tal||'aaa')[n]||'a'});break}
      const c=LM_COST[s.r];if(G.gold<c)break;if(ansOrder({k:'talent',id:t.id,c:s.c}))ansSay(ansStepText(s));ANS.i++;continue}
    if(s.k==='u'){const t=p.tower;if(!t||t.dead||t.lvl>=s.lv){ANS.i++;continue}if(t.lvl<s.lv-1){if(SIM.tick-(ANS.reAt||-999)<60||G.gold<t.def.cost[t.lvl])break;ANS.reAt=SIM.tick;ansOrder({k:'up',id:t.id,br:null});break}const c=t.def.cost[t.lvl];if(G.gold<c)break;if(ansOrder({k:'up',id:t.id,br:s.lv===3?s.br||'a':null}))ansSay(ansStepText(s));ANS.i++;continue}
    ANS.i++}
  /* the first wave goes when the opening is built (or the gold for it has run out) */
  if(G.wave<0&&!G.spawning){const s=P.steps[ANS.i];if(!s||s.w>0||G.gold<ansCost(s))ansOrder({k:'wave'})}
  /* repairs: a tower below half, while nothing is hammering at it */
  for(const t of G.towers){if(t.dead||t.def.temp||t.type==='gate'||t.fixT>0||t.buildT<1||t.hp>t.maxHp*.5||underAttack(t))continue;const c=repairCost(t);if(c>0&&G.gold>=c){ansOrder({k:'repair',id:t.id});ansSay(LT('Repair')+' · '+LT(NM(t.def,t.lvl-1)));break}}
  /* Starfall on the thickest crowd, or a boss, or a champion close to the gate */
  if(G.mod.spells&&G.sp&&G.sp[0]<=0){let best=null,bn=0;for(const e of G.enemies){if(e.dead||e.pre||e.thru||e.hid)continue;let n=e.def.boss?6:e.elite?3:0;for(const o of G.enemies)if(!o.dead&&!o.pre&&d2(o.x,o.y,e.x,e.y)<62*62)n++;n+=e.d/e.path.len*2;if(n>bn){bn=n;best=e}}
    if(best&&bn>=5){ansOrder({k:'star',x:best.x,y:best.y});ansSay(LT('Starfall on the crowd.'))}}
  /* the Oath when a tower is about to fall */
  if(G.mod.spells&&G.sp&&G.sp[1]<=0&&G.towers.some(t=>!t.dead&&t.type!=='gate'&&!t.def.temp&&t.buildT>=1&&t.hp<t.maxHp*.35)){ansOrder({k:'oath'});ansSay(LT("Mason's oath: every tower mends."))}
  /* the road's own features (the toad, the gas, the bell, the snowman...): when three or more are close */
  if(SIM.tick%30===0)G.spots.forEach((q,i)=>{if(q.cd>0)return;const S=SPOT[q.kind],R=S&&S.lit?Math.max(120,S.lit*1.5):150;let n=0;for(const e of G.enemies)if(!e.dead&&!e.pre&&d2(e.x,e.y,q.x,q.y)<R*R)n++;if(n>=3){ansOrder({k:'spot',i});ansSay(LT('The road helps')+': '+LT(ANS_SPOT[q.kind]||q.kind))}});
  /* the road's engine (the Vale's barge, Frostfang's trebuchet): hired on the thickest crowd on foot in its reach, when the gold is spare */
  const E=G.engine;if(E&&!E.demo&&E.reload<=0&&SIM.tick%12===0){const nx=P.steps[ANS.i],need=nx&&nx.w<=Math.max(G.wave,0)?ansCost(nx):0;
    if(G.gold>=E.price){let best=null,bn=0;for(const e of G.enemies){if(e.dead||e.pre||e.under||e.def.fly||!inFan(e.x,e.y))continue;let n=e.def.boss?6:0;for(const o of G.enemies)if(!o.dead&&!o.pre&&!o.def.fly&&d2(o.x,o.y,e.x,e.y)<60*60)n++;if(n>bn){bn=n;best=e}}
      /* a big crowd or a boss comes first; a small one only with gold to spare */
      if(best&&(bn>=6||bn>=3&&G.gold>=E.price+need)){ansOrder({k:'engine',x:best.x,y:best.y});ansSay(LT(engineName(E))+' — '+LT('hired on the crowd.'))}}}
  /* the golden site's power, on a crowd or a boss in its reach */
  for(const t of G.towers){if(!isLM(t)||t.dead||t.pwCd>0||t.buildT<1)continue;const R=reach(t);let n=0,boss=false;for(const e of G.enemies){if(e.dead||e.pre||e.under||d2(e.x,e.y,t.x,t.y)>R*R)continue;n++;if(e.def.boss)boss=true}
    if(n>=5||boss){ansOrder({k:'power',id:t.id});ansSay(LT(NM(t.def,0))+' — '+LT(LM[t.type].power.name));break}}
  /* a toll gate's bar, mended when a Brute has smashed it */
  for(const t of G.towers)if(t.type==='gate'&&!t.dead&&t.brokeT>0&&G.gold>=60){ansOrder({k:'mend',id:t.id});break}
  /* Aveline's Shield slam in a crowd */
  const h=G.hero;if(h&&!h.dead&&h.skillCd<=0){let n=0,boss=false;for(const e of G.enemies){if(e.dead||e.pre)continue;if(d2(e.x,e.y,h.x,h.y)<85*85){n++;if(e.def.boss)boss=true}}if(n>=4||boss){ansOrder({k:'skill'});ansSay(LT('Shield slam.'))}}}
/* ---------- starting an answer battle ---------- */
/* kit: the five towers to play (the tests); by default the player's own, as the build menu will offer them (a twin not yet won is its original) */
function ansStart(li,kit){ANS.pending=li;ANS.kit=kit||null;SIM.next=ANSWER_SEED[li]||7000+li;
  const own=kit||ROLES.map((r,i)=>{const k=(Save.data.kit||[])[i];return k&&roleOf(k)===i&&twinOpen(k)?k:r[0]});PL_NEXT={players:[{save:ansSave(li,own),me:true,name:''}]}}
/* the answer shows on a road's sheet once the player has fought that road: Save.data.tried[i] is set when a battle on road i begins;
   Test > Unlock everything shows it on every road */
const ansTried=i=>!!(Save.data&&(Save.data.ansAll||Array.isArray(Save.data.tried)&&Save.data.tried[i]||Save.data.stars[i]&&Save.data.stars[i].some(n=>n>0)));   /* a road won before the tries were kept was fought too */
function ansMarkTry(i){const d=Save.data;if(!d||typeof i!=='number'||i<0||i>4)return;if(!Array.isArray(d.tried))d.tried=[0,0,0,0,0];if(!d.tried[i]){d.tried[i]=1;Save.store()}}
{const s0=setupLevel;setupLevel=function(i,demo,ti,sandbox,vis){const on=ANS.pending!=null&&ANS.pending===i&&!demo&&!sandbox;ANS.pending=null;const d0=Save.data.diff;if(on)Save.data.diff=1;
  try{return s0.apply(this,arguments)}finally{Save.data.diff=d0;G.answer=on;G.ansRun=on;ANS.took=false;ANS.i=0;ANS.omenT=0;ANS.last=null;ANS.plan=null;ANS.log=[];if(on){ANS.plan=ansPlan(i);
    if(ANS.swapped.length){const a=ANS.swapped[0];ansSay(`${LT('On this road the answer plays the')} ${LT(NM(TOWERS[a[1]],0))}${LT(', not the')} ${LT(NM(TOWERS[a[0]],0))}.`,'#ffe08a');ANS.lastT=G.time+4}}ansBar()}}}
/* the bot moves at the start of a beat, where orders are carried out (so a watched battle is the tested one) */
{const a0=applyQueued;applyQueued=function(tick){a0(tick);if(G.answer&&G.mode==='play'&&!G.over&&!SIM.replay)ansTick()}}
/* while it plays, a tap that would change the battle is refused (the camera, pause and speed are free) */
{const o0=simOrder;simOrder=function(o){if(G.answer&&!ANS.self&&!SIM.replay&&G.mode==='play'){SFX.deny&&SFX.deny();ansSay(LT('Watching the answer: tap Take over to play.'),'#ffb3a0');return false}return o0(o)}}
/* a battle begun with the answer is never kept to resume (it would come back as an ordinary battle, with stars) */
{const r0=rollAutosave;rollAutosave=function(){if(G.ansRun)return false;return r0.apply(this,arguments)}}
function ansTakeOver(){if(!G.answer)return;G.answer=false;ANS.took=true;SFX.click&&SFX.click();UI.toast&&UI.toast(heroPortrait('warden',56),'Your battle now','Play on from here. A battle that began with the answer gives no stars.','Take over');ansBar()}
/* ---------- the end of an answer battle: what it did, and nothing saved ---------- */
function ansWire(){const e0=UI.end;UI.end=function(won){if(!G.ansRun)return e0.apply(this,arguments);G.paused=true;UI.closeMenu();G.cast=false;G.heroSel=false;camReset();const p=$('endPanel');p.classList.toggle('lost',!won);p.classList.remove('bleed','jolt','dawn');$('sEnd').classList.remove('rvgone','dwgone');$('sEnd').hidden=false;
    $('endH').textContent=won?(ANS.took?'The road holds':'The answer holds the road'):'The gate has fallen';$('endStars').hidden=true;
    $('endP').textContent=(won?`${G.lives} of ${G.mod.lives} lives left. `:`They broke through on wave ${G.wave+1} of ${G.waves.length}. `)+(ANS.took?'You took over from the answer, so this battle gives no stars.':'Watched, not played: no stars and no gems. Now win it yourself.');
    const A=$('bEndA'),B=$('bEndB'),C=$('bEndC');A.textContent='Back to the map';A.onclick=()=>{SFX.click();UI.go(UI.select)};B.textContent='Play it yourself';B.hidden=false;B.onclick=()=>{SFX.click();const li=G.li;UI.go(()=>UI.play(li,0))};C.hidden=true;
    $('endTally').innerHTML=`<span><b>${G.stats.kills}</b>enemies felled</span><span><b>${G.towers.length}</b>towers standing</span><span><b>${G.stats.lost}</b>towers lost</span>`;
    G.answer=false;ansBar()};
  const t0=UI.tick;UI.tick=function(){const r=t0.apply(this,arguments);if(G.ansRun&&!ANS.took&&G.mode==='play'&&(++ANS_UI%6===0))ansBar();return r}}
setTimeout(ansWire,0);   /* UI is made by the last part (05-ui.js) */
/* a battle the player begins on a living road is a try (not the answer itself, the sandbox, a replay or a watched camp); Unlock everything shows them all */
setTimeout(()=>{const p0=UI.play;UI.play=function(i,ti,sb){const mine=ANS.pending==null&&!sb&&typeof i==='number'&&!deadWorld();const r=p0.apply(this,arguments);
    if(mine&&G.mode==='play'&&!G.demo&&!G.sandbox&&!SIM.replay&&!window.HF_WATCH)ansMarkTry(i);return r};
  const b9=document.getElementById('bT9');if(b9)b9.addEventListener('click',()=>{Save.data.ansAll=true;Save.store()})},0);
/* ---------- on screen: the caption under the plaques, Take over, the next site ---------- */
function ansBar(){let b=document.getElementById('ansBar');const on=G.mode==='play'&&G.ansRun&&!ANS.took&&$('sEnd').hidden;
  if(!on){if(b)b.hidden=true;return}
  if(!b){if(!document.getElementById('ansCss')){const st=document.createElement('style');st.id='ansCss';st.textContent=`#ansBar{position:absolute;left:16px;top:66px;z-index:6;width:min(520px,calc(100% - 340px));min-width:300px;padding:9px 12px 10px 14px;border-radius:12px;background:linear-gradient(#2b3262f2,#171b34f2);border:2px solid #c9a24a;box-shadow:0 4px 0 #10132a,0 0 0 1px rgba(255,236,190,.12) inset;color:#f7edd3;pointer-events:auto}
#ansBar .ah{display:flex;align-items:baseline;gap:10px;margin-bottom:3px}#ansBar .ah b{font:400 24px/1 var(--display);color:#ffe08a;text-shadow:0 2px 0 #000}#ansBar .ah .st{margin-left:auto;font-weight:800;font-size:13px;color:#aab3d9}
#ansBar p{margin:0 0 8px;font-weight:700;font-size:15.5px;line-height:1.3;min-height:2.6em;text-wrap:balance}#ansBar .ab{display:flex;gap:8px}#ansBar .ab .btn{min-width:0}
body.ui1 #ansBar{zoom:1.15}body.ui2 #ansBar{zoom:1.3}@media (max-height:430px){#ansBar{top:58px;padding:6px 10px 7px}#ansBar p{font-size:14px;min-height:0;margin-bottom:6px}#ansBar .ah b{font-size:20px}}`;document.head.appendChild(st)}
    b=document.createElement('div');b.id='ansBar';b.innerHTML='<div class="ah"><b></b><span class="st"></span></div><p></p><div class="ab"><button class="btn sm" id="ansTake"></button><button class="btn sm ghost" id="ansFast"></button></div>';document.getElementById('hud').appendChild(b);
    b.querySelector('#ansTake').onclick=ansTakeOver;b.querySelector('#ansFast').onclick=()=>{SFX.click&&SFX.click();ANS.spd=ANS.spd===4?1:ANS.spd===2?4:2;ansSpeed();ansBar()}}
  b.hidden=false;b.querySelector('.ah b').textContent=LT('The answer');b.querySelector('#ansTake').textContent=LT('Take over');b.querySelector('#ansFast').textContent=(ANS.spd||1)+'×';
  const P=ANS.plan,s=P&&P.steps[ANS.i];b.querySelector('.st').textContent=P?`${Math.min(ANS.i,P.steps.length)} / ${P.steps.length}`:'';
  const fresh=ANS.last&&G.time-ANS.lastT<3.5;b.querySelector('p').textContent=fresh?ANS.last:s?LT('Next')+': '+ansStepText(s)+(ansCost(s)?` (${ansCost(s)})`:''):LT('Every tower is built. Now it holds.');
  b.querySelector('p').style.color=fresh&&ANS.lastCol?ANS.lastCol:''}
/* faster than Fast while watching: 2x and 4x */
function ansSpeed(){if(!G.ansRun||ANS.took)return;G.speed=ANS.spd||1}
let ANS_UI=0;
/* the next site: a gold ring that breathes and the tower's picture, faint, where it will stand; an arrow over a tower that will be raised */
const ANS_ICON={};
function ansMark(c){if(!G.ansRun||ANS.took||G.mode!=='play'||!ANS.plan)return;const s=ANS.plan.steps[ANS.i];if(!s||s.k==='h')return;const p=ansPlot(s);if(!p)return;const t=G.time,a=.55+.35*Math.sin(t*4);
  c.save();c.strokeStyle=`rgba(255,214,90,${a})`;c.lineWidth=3;c.setLineDash([8,6]);c.lineDashOffset=-t*20;ell(c,p.x,p.y+2,38,16);c.stroke();c.setLineDash([]);
  if(s.k==='b'&&!p.tower){const key=s.t;let ic=ANS_ICON[key+(DEAD?'d':'')];if(!ic)ic=ANS_ICON[key+(DEAD?'d':'')]=towerIcon(s.t,1,64);c.globalAlpha=.45+.15*Math.sin(t*3);c.drawImage(ic,p.x-32,p.y-58,64,64);c.globalAlpha=1}
  else if(s.k==='u'&&p.tower){const top=p.tower.def.top[p.tower.lvl-1],y=p.y-top-34-Math.sin(t*4)*4;c.fillStyle=`rgba(255,214,90,${a+.1})`;c.beginPath();c.moveTo(p.x,y-12);c.lineTo(p.x+11,y+2);c.lineTo(p.x+4,y+2);c.lineTo(p.x+4,y+12);c.lineTo(p.x-4,y+12);c.lineTo(p.x-4,y+2);c.lineTo(p.x-11,y+2);c.closePath();c.fill();c.strokeStyle='rgba(20,16,30,.8)';c.lineWidth=1.5;c.stroke()}
  const cost=ansCost(s);if(cost){c.font='800 14px "Alegreya Sans",sans-serif';c.textAlign='center';c.lineWidth=4;c.strokeStyle='rgba(20,16,30,.85)';c.strokeText(cost,p.x,p.y+30);c.fillStyle=G.gold>=cost?'#ffe08a':'#ffb3a0';c.fillText(cost,p.x,p.y+30)}c.restore()}
{const d0=drawHawks;drawHawks=function(c){d0(c);ansMark(c)}}
/* ---------- the road sheet: Watch the answer ---------- */
function ansWatch(li){SFX.start&&SFX.start();ANS.spd=1;UI.go(()=>{ansStart(li);UI.play(li,0);ansSpeed()})}
/* a gold button under the road's description, not a fifth card: a fifth card squeezed the trials so their text wrapped and the sheet ran off a wide
   phone's screen. The sheet also scrolls if a long description still does not fit */
function ansSheet(){const i=window.__stageI,m=document.getElementById('stageM');if(!m)return;let w=document.getElementById('ansWatch');
  if(!document.getElementById('ansSheetCss')){const st=document.createElement('style');st.id='ansSheetCss';st.textContent=`#ansWatch{display:flex;align-items:center;gap:12px;margin:2px 0 0}#ansWatch .btn{min-width:0;flex:none}#ansWatch span{font-size:14px;line-height:1.25;font-weight:700;color:#aab3d9}
#sStage .trial{display:grid;grid-template-columns:auto 1fr;column-gap:10px;align-content:start;padding:12px 14px 12px}#sStage .trial svg.big{width:32px;height:32px;margin:0;align-self:center}#sStage .trial>b{margin:0;align-self:center}#sStage .trial ul,#sStage .trial .stars{grid-column:1/-1}#sStage .trial ul{min-height:56px;margin:8px 0 8px}#sStage #stageM{font-size:15.5px;line-height:1.3}#sStage .sheet .hd{margin-bottom:10px}#sStage .panel.sheet .hd p{margin-bottom:5px}#sStage .panel.sheet{padding-bottom:14px!important}#sStage .panel.sheet{max-height:calc(100% - 10px);overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#a3761c transparent}`;document.head.appendChild(st)}
  if(!w){w=document.createElement('div');w.id='ansWatch';w.innerHTML='<button class="btn sm"></button><span></span>';m.parentNode.appendChild(w)}
  const ok=!DEAD&&typeof i==='number'&&!isSide(i)&&i>=0&&i<=4&&ansTried(i);w.hidden=!ok;sheetFit();if(!ok)return;
  w.querySelector('button').textContent='▶ '+LT('Watch the answer');w.querySelector('span').textContent=LT('Played for you, with a note on every move. Take over whenever you like; no stars.');w.querySelector('button').onclick=()=>ansWatch(i)}
/* the last resort: a sheet still taller than the stage is drawn a little smaller (never below 82%), so the trials are never cut off on a wide phone */
function sheetFit(){const pn=document.querySelector('#sStage .panel.sheet');if(!pn)return;pn.style.zoom='';const room=pn.parentNode.clientHeight-10,h=pn.scrollHeight+2;pn.style.zoom=h>room&&room>0?String(Math.max(.82,room/h)):''}
if(typeof MutationObserver!=='undefined')setTimeout(()=>{const box=document.getElementById('trials');if(box)new MutationObserver(()=>ansSheet()).observe(box,{childList:true})},0);
/* ---------- the tests: a whole road with nothing drawn ---------- */
async function ansTest(li,opts){opts=opts||{};if(opts.army&&typeof ARMY!=='undefined'){const id=LEVELS[li].id;Object.assign(ARMY[id],opts.army);armyApply();LEVELS[li].P=null}
  /* tests only: opts.map plays other towers in a role ({B:'roost'}: a two-tower answer), opts.fix changes the road's ANSWER_FIX for this battle */
  const id0=LEVELS[li].id,fx0=ANSWER_FIX[id0];ANS.map=opts.map||null;if(opts.fix)ANSWER_FIX[id0]=Object.assign({},fx0||{},opts.fix);
  try{ansStart(li,opts.kit);UI.play(li,0)}finally{ANS.map=null;if(fx0)ANSWER_FIX[id0]=fx0;else delete ANSWER_FIX[id0]}ANS.spd=1;G.paused=false;const t0=Date.now(),L=G.L,lk={};
  const l0=leak;leak=function(e){const k=(G.wave+1)+':'+e.type+(e.ver?'/'+e.ver:'')+'@'+G.L.P.indexOf(e.path);lk[k]=(lk[k]||0)+1;return l0(e)};
  const tl=[];let n=0;try{while($('sEnd').hidden&&n<60*60*60){simRun(60);n+=60;if(n%(60*30)===0)tl.push(G.lives);if(G.paused&&$('sEnd').hidden)G.paused=false}}finally{leak=l0}
  return{road:L.id,won:G.lives>0&&G.wave>=G.waves.length-1,lives:G.lives,wave:G.wave+1,of:G.waves.length,steps:ANS.i+'/'+(ANS.plan?ANS.plan.steps.length:0),towers:G.towers.length,lost:G.stats.lost,gold:Math.round(G.gold),secs:Math.round(n/60),ms:Date.now()-t0,leaks:lk,tl:tl.join(',')}}
