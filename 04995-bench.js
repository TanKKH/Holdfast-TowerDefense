
/* ================= the frame counter and the benchmark =================
   FPS: Settings > Frame counter (Save.data.fps) shows frames a second, the frame time and a strip of the last 96 frames at the top of every
     screen; Small (Save.data.fps 2) shows only the number, bottom left. It counts frames drawn, which follow Settings > Frame rate (FR, below).
   Bench: Settings > Benchmark plays a trailer of about a minute at the current graphics setting and measures every frame: roads and side
     stories in turn, then the dead world under the blood moon, then a last stand on the last road. Towers, heroes, enemies, bosses, supplies
     and road features are read from their tables (LEVELS, TOWERS, HEROES, ENEMIES, GOODS, SPOT), so new content joins in by itself.
     It saves nothing: Save.store is switched off for the run and the save is restored. Results: average fps, 1% low, slowest frame, work per
     frame against the frame time, measured refresh rate, and every shot. Stop or Esc ends it early. */
const FPS=(()=>{let el=null,g=null,on=false,sm=false,force=false,last=0,acc=0,n=0,t0=0,k=0,hi=0;const N=96,hist=new Float32Array(N);
  function make(){el=document.createElement('div');el.id='fps';el.setAttribute('translate','no');el.setAttribute('aria-hidden','true');
    el.innerHTML='<b>--</b><small>FPS</small><em>-- ms</em><canvas width="96" height="24"></canvas>';document.body.appendChild(el);g=el.querySelector('canvas').getContext('2d')}
  function show(){const v=on||force;if(v&&!el)make();if(el){el.hidden=!v;el.className=sm?'sm':''}last=t0=acc=n=0}
  /* the strip: one bar a frame, green within a 60 Hz frame, gold within two, red beyond; the line is 16.7 ms (at Frame rate 30: a 30 a second frame, 33.3 ms) */
  function graph(){const c=g,f=FR.fps(),tf=1000/(f&&f<60?f:60);c.clearRect(0,0,N,24);for(let i=0;i<N;i++){const d=hist[(hi+i)%N];if(!d)continue;const h=Math.max(1,Math.min(24,d/50*24));c.fillStyle=d<=tf*1.06?'#7bd24f':d<=tf*2.04?'#f4c542':'#e8574b';c.fillRect(i,24-h,1,h)}
    c.fillStyle='rgba(255,255,255,.4)';c.fillRect(0,24-Math.round(tf/50*24),N,1)}
  function tick(now){if(!el||el.hidden)return;const dt=last?now-last:0;last=now;if(!dt||dt>1500)return;hist[hi]=dt;hi=(hi+1)%N;acc+=dt;n++;if(++k%4===0&&!sm)graph();
    if(!t0)t0=now;if(now-t0>=500){const f=1000*n/acc;el.children[0].textContent=Math.round(f);el.children[2].textContent=(acc/n).toFixed(1)+' ms';const ok=FR.fps()===30?27:55;el.className=(sm?'sm ':'')+(f>=ok?'':f>=ok*.55?'mid':'low');t0=now;acc=n=0}}
  return{set(v){on=!!v;sm=v===2;show()},force(v){force=!!v;show()},tick,get on(){return on}}})();

/* ================= the frame rate =================
   Settings > Frame rate (Save.data.fr): 0 Save battery, 30 fps; 1 Normal, 60 (default); 2 Max, every frame the screen shows (90, 120, 144...).
   The loop (frame in 05-ui.js) asks skip(now) first, and skipped frames do nothing at all (no step, no drawing, no effects pass), so the CPU
   and GPU rest (phone heat, battery). The pace is kept on average (next moves on by exactly one interval; a frame more than one interval late
   restarts it), so 60 on a 144 Hz screen draws on every second or third refresh.
   Max is offered only where the screen is faster than 60 Hz (maxHz: the app's fastest display mode, or the fastest the page has measured,
   PACE.base). The benchmark is never capped.
   In the Android app (android/, HFApp from MainActivity) the display mode is switched too: 60 Hz for Save battery and Normal, the fastest for
   Max and the benchmark, so the display and the system compositor also run slower. */
const FR=(()=>{let next=0;const app=()=>window.HFApp||null;
  const want=()=>{const v=Save.data&&Save.data.fr;return v===0||v===2?v:1};
  function maxHz(){let a=0;try{const h=app();if(h&&h.maxHz)a=+h.maxHz()||0}catch(e){}return Math.max(a,PACE.base<1e8?1000/PACE.base:0)}
  const can=()=>maxHz()>66;
  /* frames a second the loop keeps to, 0 for no cap */
  const fps=()=>Bench.on?0:[30,60,0][want()];
  function skip(now){const f=fps();if(!f){next=0;return false}const iv=1000/f;
    if(next&&now<next-Math.min(4,PACE.base*.45))return true;
    next=next&&now-next<iv?next+iv:now+iv;return false}
  /* the app's screen: fast for Max and the benchmark, 60 Hz otherwise */
  function screen(){try{const h=app();if(h&&h.hz)h.hz(Bench.on||want()===2?999:60)}catch(e){}document.body.classList.toggle('fr30',fps()===30)}
  function set(v){Save.data.fr=v;Save.store();next=0;screen()}
  return{fps,skip,set,can,maxHz,want,apply:screen,screen}})();

const Bench=(()=>{
  let B=null,ui=null,res=null,gpu=null,last=null;
  const sm=u=>{u=clamp(u,0,1);return u*u*(3-2*u)};
  const ROMAN=n=>{let s='';for(const [v,c] of[[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']])while(n>=v){s+=c;n-=v}return s};
  /* what there is, straight from the tables */
  const specials=()=>new Set(LEVELS.concat(typeof SIDE!=='undefined'?SIDE:[]).map(L=>L.special&&L.special[2]).filter(Boolean));
  const kinds=()=>{const sp=specials();return Object.keys(TOWERS).filter(k=>k!=='gate'&&k!=='stake'&&k!=='levy'&&k!=='icewall'&&!TOWERS[k].temp&&!sp.has(k))};
  const foes=()=>Object.keys(ENEMIES).filter(k=>!ENEMIES[k].boss&&!(typeof SIDE_FOES!=='undefined'&&SIDE_FOES.includes(k)));
  /* a map's own horde: the kinds in its waves (every kind if none) */
  const foesOf=L=>{const ks=new Set();for(const w of L.waves||[])for(const g of w){const D=ENEMIES[g[0]];if(D&&!D.boss&&!D.swim)ks.add(g[0])}return ks.size?[...ks]:foes()};
  function bossOf(L){for(let i=L.waves.length-1;i>=0;i--)for(const g of L.waves[i]){const D=ENEMIES[g[0]];if(D&&D.boss)return g[0]}return null}
  /* the shots: roads and side stories in turn, then the dead world, then the last stand. Each side story's last stage stands in for a road;
     a shot builds only its map's two or three kinds (DEMO_KIT, 0490y-demo.js) plus its own tower, and fights its own map's horde */
  function plan(){const S=[],n=LEVELS.length,sides=typeof ARCS!=='undefined'?ARCS.map(a=>a.stages[a.stages.length-1]):[];
    const roads=[0,2,3].filter(i=>i<n-1);roads.forEach((li,j)=>{S.push({li,vis:['day','day','storm'][j]});if(sides[j])S.push({li:sides[j],vis:['storm','day','day'][j]})});
    S.push({li:Math.min(1,n-1),vis:'day',dead:true});
    S.push({li:n-1,vis:'night',last:true});
    S.forEach((s,i)=>{s.i=i;s.cam=s.last?'final':['rise','glide','push','drift'][i%4];s.rec=[];s.work=[]});return S}
  /* each shot frames the most scenic part of its map from far out (scenic: the view at the widest zoom, zW, holding most of the map's set
     pieces, roads, build sites and golden site); the horde enters where the roads come into that view; the camera stays between zW and ZN.
     On the Dunes the view holds the Sun obelisk: gates open, the marksman fires early, and the obelisk's Eclipse is the shot's slow-motion
     beat, with the camera easing in (B.look) */
  const ZN=1.3,zW=()=>Math.max(CAM_MIN,.62);
  function scenic(need){const L=G.L,z=zW(),vw=Math.min(FW,VW/z),vh=Math.min(FH,H/z),road=[],sp=G.plots.find(p=>p.special&&!p.toll),pl=G.plots.filter(p=>!p.special&&!p.toll);
    for(const p of L.P){if(p.nodraw||p.thin||p.lava)continue;for(let i=0;i<p.pts.length;i+=4)road.push(p.pts[i])}
    const box=typeof scenesOf==='function'?scenesOf(L).map(sceneBox):[],xs=[],ys=[];for(let x=vw/2;x<=FW-vw/2+.5;x+=48)xs.push(x);for(let y=vh/2;y<=FH-vh/2+.5;y+=48)ys.push(y);
    if(!xs.length)xs.push(FW/2);if(!ys.length)ys.push(FH/2);let best=null,bs=-1;
    for(const cx of xs)for(const cy of ys){const x0=cx-vw/2,x1=cx+vw/2,y0=cy-vh/2,y1=cy+vh/2,inn=(x,y,m)=>x>x0+vw*m&&x<x1-vw*m&&y>y0+vh*m&&y<y1-vh*m;
      if(need&&sp&&!inn(sp.x,sp.y-60,.16))continue;
      let s=0;for(const b of box){const ox=Math.max(0,Math.min(x1,b.x1)-Math.max(x0,b.x0)),oy=Math.max(0,Math.min(y1,b.y1)-Math.max(y0,b.y0));s+=3*ox*oy/((b.x1-b.x0)*(b.y1-b.y0))}
      let n=0;for(const q of road)if(inn(q[0],q[1],.08))n++;s+=6*n/Math.max(1,road.length);
      n=0;for(const p of pl)if(inn(p.x,p.y,.06))n++;s+=3*n/Math.max(1,pl.length);if(sp&&inn(sp.x,sp.y-40,.1))s+=1.5;
      if(s>bs){bs=s;best={x:cx,y:cy}}}
    return best||(sp?{x:clamp(sp.x,vw/2,FW-vw/2),y:clamp(sp.y,vh/2,FH-vh/2)}:{x:FW/2,y:FH/2})}
  /* the stretches of each road inside a view: where to put the horde, and where it comes in */
  function roadsIn(f){const z=zW(),vw=VW/z,vh=H/z,x0=f.x-vw/2+40,x1=f.x+vw/2-40,y0=f.y-vh/2+60,y1=f.y+vh/2-40,out=[];
    G.L.P.forEach((p,k)=>{const a=p.pts,ds=[];for(let i=0;i<a.length;i+=2)if(a[i][0]>x0&&a[i][0]<x1&&a[i][1]>y0&&a[i][1]<y1)ds.push(i*STEP);out[k]=ds});return out}
  const tough=(e,m)=>{if(e){e.maxHp*=m;e.hp=e.maxHp}return e};
  /* the thickest crowds on the ground, at least 140 apart, thickest first */
  function hots(){const es=G.enemies.filter(e=>!e.dead&&!e.def.fly&&e.x>50&&e.x<FW-50&&e.y>70&&e.y<FH-50),c=[];
    for(let i=0;i<es.length;i+=2){const e=es[i];let n=0;for(const f of es)if(d2(e.x,e.y,f.x,f.y)<5600)n++;c.push({x:e.x,y:e.y,n})}
    c.sort((a,b)=>b.n-a.n);const out=[];for(const p of c){if(out.every(q=>d2(q.x,q.y,p.x,p.y)>140*140))out.push(p);if(out.length>=4)break}
    return out.length?out:[{x:FW/2,y:FH/2,n:0}]}

  /* ---------- one shot ---------- */
  function setup(s){const L=LVL(s.li),hs=Object.keys(HEROES);SBDEAD=!!s.dead;Save.data.hero=hs[s.i%hs.length];
    UI.play(s.li,0,true,s.vis);G.mode='bench';$('hud').hidden=true;UI.clearToasts();UI.closeMenu();$('banner').hidden=true;cv.classList.remove('enter');
    G.gold=1e7;if(s.dead){G.moon=true;G.sbMoon=true;G.moonA=1}
    s.show=!s.dead&&!s.last&&L.gates&&L.special&&L.special[2]==='obelisk'?'obelisk':null;if(s.show)s.cam='drift';s.view=scenic(!!s.show);s.inV=roadsIn(s.view);
    /* a tower on every site: the road's own on its golden site, the rest in turn, most at their last level, the final forms taking turns */
    const ks=s.last||typeof DEMO_KIT==='undefined'||!DEMO_KIT[L.id]?kinds():DEMO_KIT[L.id];let j=s.i*5,best=null;
    G.plots.forEach((p,i)=>{if(p.toll||p.tower)return;const type=p.special||ks[(j++)%ks.length],D=TOWERS[type];if(!D)return;let t=null;try{t=buildTower(p,type,true)}catch(er){}if(!t)return;t.buildT=1;t.pop=0;
      const max=D.max||3,lv=s.last||i%3!==2?max:Math.max(1,max-1),br=D.alt&&(i+s.i)%2?'b':'a';for(let g=0;t.lvl<lv&&g<6;g++)upgradeTower(t,true,br);
      if(!p.special&&t.lvl>=max&&(!best||Math.hypot(t.x-s.view.x,t.y-s.view.y)<Math.hypot(best.x-s.view.x,best.y-s.view.y)))best=t});
    if(best&&typeof crownTower==='function')crownTower(best);s.crown=best;
    /* the horde already on the road, every kind in turn, tougher than usual so the crowd lasts; the road's boss (the dead king in the dead world) */
    const fs=s.foes=s.last?foes():foesOf(L),ps=G.L.P,ok=ps.map((p,k)=>k).filter(k=>typeof roadOk==='function'?roadOk(G.L,k):!ps[k].thin&&!ps[k].lava),n0=s.last?30:18;
    for(let i=0;i<n0;i++){const k=ok[i%ok.length],ds=s.inV[k]||[],e=spawn(fs[(i*7+s.i*5)%fs.length],k);if(!e)continue;e.pre=false;e.d=ds.length?ds[Math.floor(((i*.618)%1)*ds.length)]:(.05+((i*.618)%1)*.6)*e.path.len;place(e);tough(e,2.2)}
    const bk=s.dead&&EDEF('gorrath')?'gorrath':bossOf(L);if(bk&&EDEF(bk)){const e=spawn(bk,EDEF(bk).swim&&L.seaPath!=null?L.seaPath:ok[0]);if(!EDEF(bk).swim){e.pre=false;e.d=e.path.len*.3;place(e)}tough(e,5);s.boss=e}
    if(s.last){const o=LEVELS.map(bossOf).filter(k=>k&&k!==bk);if(o.length){const e=spawn(o[s.i%o.length],ps.length>1?1:0);e.d=e.path.len*.24;place(e);tough(e,5)}}
    s.focus=hots()[0];if(G.hero){const r=roadPoint(s.focus.x,s.focus.y,220);if(r)heroMove(r.x,r.y,true)}
    /* the Dunes: the gates open, the obelisk with its talents (its noon strike early), the marksman about to fire */
    if(s.show){KIT.gatesOn=true;const ob=G.towers.find(t=>t.type==='obelisk'&&!t.dead);if(ob&&typeof lmDef==='function'){ob.tal=['a','b','a'];lmDef(ob);ob.noonT=4}
      const sn=(KIT.ev||[]).find(q=>q.d.id==='sniper');if(sn){sn.clock=.5;sn.warn=0}}
    /* the ground sharp enough for the closest the camera comes */
    World.zoom(s.cam==='final'?1.45:ZN,true);B.camK=null;B.look=null;B.ev=0;B.feedT=0;B.slow=0;B.rate=1;camera(s,0,0);
    card(s)}
  const EV=[[1.3,'star'],[2.4,'hero'],[3.1,'goods'],[4,'spots'],[4.6,'engine'],[5.3,'star2'],[6.6,'oath']];
  const EVO=[[1,'star'],[2,'hero'],[3.1,'obelisk'],[5.6,'goods'],[6.6,'oath']];
  const EVL=[[.9,'star'],[1.5,'goods'],[2.1,'hero'],[2.7,'spots'],[3.2,'engine'],[4.1,'star2'],[4.9,'star'],[5.5,'oath'],[6.1,'goods'],[6.7,'star']];
  function act(k){const h=hots(),p=h[0];
    if(k==='star'||k==='star2'){castStar(p.x,p.y);if(k==='star2'){B.slow=1.3;if(h[1])castStar(h[1].x,h[1].y)}}
    else if(k==='hero'){const H=G.hero;if(H&&!H.dead){H.skillCd=0;heroSkill()}}
    else if(k==='goods')GOODS.forEach((g,i)=>{const q=h[(i+1)%h.length];try{useItem(g.id,q.x,q.y)}catch(er){}});
    else if(k==='spots'){for(const sp of G.spots){sp.cd=0;try{useSpot(sp)}catch(er){}}}
    else if(k==='engine'){const E=G.engine;if(E){E.reload=0;const t=G.enemies.find(e=>!e.dead&&!e.def.fly&&inFan(e.x,e.y));if(t)engineFire(E,t.x,t.y)}}
    else if(k==='obelisk'){const t=G.towers.find(o=>o.type==='obelisk'&&!o.dead);if(t){B.look={x:t.x,y:t.y-70,z:1.22,t:0,T:3.4};B.slow=1.5;t.pwCd=0;if(typeof lmPower==='function')lmPower(t);t.noonT=Math.min(t.noonT||9,1.7)}}
    else if(k==='oath'){castOath();if(typeof benchSpells==='function')benchSpells(B.s.i,h);if(typeof benchLandmarks==='function')benchLandmarks()}}
  /* more of the horde from the road's ends whenever the crowd thins */
  function feed(dt){B.feedT-=dt;if(B.feedT>0)return;B.feedT=.45;let alive=0;for(const e of G.enemies)if(!e.dead)alive++;if(alive>=(B.s.last?34:22))return;
    const fs=B.s.foes||foes(),iv=B.s.inV||[];G.L.P.forEach((p,k)=>{if(!(typeof roadOk==='function'?roadOk(G.L,k):!p.thin&&!p.lava))return;const e=tough(spawn(fs[(B.fi++*7)%fs.length],k),2.2),ds=iv[k];
      if(e&&ds&&ds.length&&!e.def.swim){e.pre=false;e.d=Math.max(0,ds[0]-160);place(e)}})}
  /* the camera: each shot has its move, followed smoothly */
  /* moves run between the thickest crowd (s.focus) and the scenic view (s.view), zoom between zW and ZN, never closer than 1.45 (the last crown) */
  function camera(s,u,dt){let x,y,z;const f=s.focus,v=s.view||f,e=sm(u),zw=zW(),zm=(zw+ZN)/2,MX=v.x,MY=v.y,SW=VW/zm,SH=H/zm;
    if(s.cam==='rise'){z=lerp(ZN,zw,e);x=lerp(f.x,MX,e);y=lerp(f.y,MY,e)}
    else if(s.cam==='glide'){z=lerp(zm,zw,e);x=lerp(MX-SW*.16,MX+SW*.16,e);y=MY+Math.sin(u*3)*20}
    else if(s.cam==='push'){const b=s.boss&&!s.boss.dead?s.boss:null;z=lerp(zw,ZN*.95,e);x=lerp(MX,b?b.x:f.x,e*.8);y=lerp(MY,(b?b.y:f.y)-30,e*.8)}
    else if(s.cam==='drift'){z=zw+.06+.04*Math.sin(u*2.4);x=lerp(MX-SW*.08,MX+SW*.08,u);y=lerp(MY-SH*.05,MY+SH*.05,u)}
    else{const c=s.crown||f,q=sm(u*1.3-.15);z=lerp(1.45,zw,q);x=lerp(c.x,MX,q);y=lerp(c.y-30,MY,q)}
    /* a beat that wants a closer look for a moment (the obelisk's Eclipse) */
    const K=B.look;if(K){K.t+=dt;const w=sm(K.t/.8)*(1-sm((K.t-K.T+.9)/.9));x=lerp(x,K.x,w);y=lerp(y,K.y,w);z=lerp(z,K.z,w);if(K.t>K.T)B.look=null}
    if(B.camK==null){B.cx=x;B.cy=y;B.cz=z;B.camK=1}else{const a=1-Math.exp(-dt*5);B.cx+=(x-B.cx)*a;B.cy+=(y-B.cy)*a;B.cz+=(z-B.cz)*a}
    CAM.tz=null;CAM.z=clamp(B.cz,CAM_MIN,CAM_MAX);CAM.x=B.cx-VW/(2*CAM.z);CAM.y=B.cy-H/(2*CAM.z);camClamp()}

  /* ---------- the overlay: letterbox, black, title cards, the name at the start and the end ---------- */
  function overlay(){if(ui)return ui;const d=document.createElement('div');d.id='bench';d.hidden=true;
    d.innerHTML='<i class="lb t"></i><i class="lb b"></i><div class="blk"></div><div class="bcard"><small translate="no"></small><b></b><span></span></div>'+
      '<div class="blogo"><b translate="no">Holdfast</b><span></span></div><div class="bmeta"><span translate="no"></span><i><u></u></i></div><button class="btn ghost sm" id="bBenchX">Stop</button>';
    $('stage').appendChild(d);d.querySelector('#bBenchX').onclick=()=>{SFX.unlock();SFX.click();stop()};return ui=d}
  const black=v=>ui.classList.toggle('black',v);
  function logo(sub){const l=ui.querySelector('.blogo');l.lastElementChild.textContent=sub;l.classList.toggle('on',!!sub)}
  function card(s){const L=LVL(s.li),c=ui.querySelector('.bcard'),zh=Lang.cur==='zh',n=s.li+1;
    c.children[0].textContent=s.dead?LT('The Hollowing'):s.last?LT('The last stand'):L.side?LT(L.arc.short):zh?'第'+n+'路':'Road '+ROMAN(n);
    c.children[1].textContent=LN(L);c.children[2].textContent=s.dead?'Under the blood moon':s.last?'Everything at once':s.vis==='night'?'By night':s.vis==='storm'?'In the storm':'By day';c.classList.remove('on')}
  const rule=s=>s.dead?'Under the blood moon':s.last?'Everything at once':s.vis==='night'?'By night':s.vis==='storm'?'In the storm':'By day';

  /* ---------- the run ---------- */
  function start(){if(B)return;const S=plan();
    B={S,k:-1,s:null,st:'intro',T:0,last:0,prev:0,snap:JSON.stringify(Save.data),store:Save.store,sb:SBDEAD,slow:0,rate:1,feedT:0,fi:0,ev:0,D:clamp(60/S.length,6,9),
      warm:sprJobs(foes(),true,[1]).concat(sprJobs(foes(),false,[1,1.7])),broken:null,hzRec:[]};
    Save.store=()=>{};FR.screen();if(res)res.hidden=true;$('sSet').hidden=true;UI.closeMenu();UI.show(null);$('hud').hidden=true;G.mode='bench';G.paused=false;
    const o=overlay();o.hidden=false;o.className='';void o.offsetWidth;o.classList.add('on','black');logo('Benchmark');
    o.querySelector('.bmeta span').textContent=LT('Benchmark')+' · '+LT(GFX.NAMES[GFX.lv]||'Classic')}
  function stop(){if(B&&!B.broken)B.broken='stopped'}
  /* a fault inside the run ends it (the save put back) instead of stopping the game's loop */
  function frame(now){if(!B)return;try{step(now)}catch(er){console.warn('Benchmark stopped:',er&&er.message);B.broken='error';try{finish()}catch(e2){}}}
  function step(now){const dt=B.last?Math.min(.1,(now-B.last)/1000):0;B.last=now;B.T+=dt;
    if(B.broken){finish();return}
    if(B.st==='intro'&&B.T>=1&&!B.music){B.music=1;Music.start('battle')}
    if(B.warm.length&&B.st!=='run'&&!(B.st==='intro'&&B.T<1.05))sprWarm(B.warm,B.st==='intro'?16:30);
    B.rate+=((B.slow>0?.28:1)-B.rate)*(1-Math.exp(-dt*9));if(B.slow>0)B.slow-=dt;
    const s=B.s;
    if(B.st==='intro'){if(B.T>2.6&&(!B.warm.length||B.T>6.5)){logo(null);B.T=0;B.st='cut';black(true)}}
    else if(B.st==='cut'){if(B.T>.5)next()}
    else if(B.st==='run'||B.st==='out'){const u=Math.min(1,B.T/B.D);camera(s,u,dt);feed(dt);
      const evs=s.last?EVL:s.show?EVO:EV,sc=B.D/8.5;while(B.ev<evs.length&&B.st==='run'&&B.T>=evs[B.ev][0]*sc)act(evs[B.ev++][1]);
      const c=ui.querySelector('.bcard');if(B.st==='run'&&B.T>.15&&B.T<2.5)c.classList.add('on');else c.classList.remove('on');
      {const w=Math.round((B.k+Math.min(1,B.T/B.D))/B.S.length*200)/2+'%',u=ui.querySelector('.bmeta u');if(u.style.width!==w)u.style.width=w}   /* half-percent steps: a new width is a new layout */
      if(B.st==='run'&&B.T>=B.D){B.st='out';B.T=0;black(true)}
      else if(B.st==='out'&&B.T>.45){if(B.k<B.S.length-1)next();else{B.st='end';B.T=0;logo('The road ends at your walls.')}}}
    else if(B.st==='end'&&B.T>2.8)finish()}
  function next(){B.k++;B.s=B.S[B.k];B.st='run';B.T=0;setup(B.s);black(false);FPS.force(true)}
  /* every frame's time from the one before, and the work done in it, counted once the shot has settled */
  function after(now,work){if(!B)return;const iv=B.prev?now-B.prev:0;B.prev=now;if(B.st==='intro'&&B.T>.3&&B.T<1&&iv>0)B.hzRec.push(iv);if(B.st==='run'&&B.T>.75&&iv>0&&iv<1000){B.s.rec.push(iv);B.s.work.push(work)}}
  function finish(){const b=last=B;B=null;Save.store=b.store;Save.data=JSON.parse(b.snap);SBDEAD=b.sb;FPS.force(false);FR.screen();ui.hidden=true;ui.className='';logo(null);
    World.zoom(1,true);UI.title();if(b.S.some(s=>s.rec.length>30))results(b);else if(b.broken==='hidden')note('The benchmark stopped: the page was hidden.')}

  /* ---------- the result ---------- */
  const pct=(a,p)=>{if(!a.length)return 0;const s=a.slice().sort((x,y)=>x-y);return s[Math.min(s.length-1,Math.floor(p*s.length))]};
  const avgF=a=>a.length?1000*a.length/a.reduce((x,y)=>x+y,0):0,mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
  function hz(all,quiet){const p=quiet.length>8?pct(quiet,.5):pct(all,.1);if(!p)return 60;const r=1000/p;let best=r;for(const h of[30,48,50,60,72,75,90,100,120,144,165,240])if(Math.abs(h-r)/h<.08)best=h;return Math.round(best)}
  /* some phones (Xiaomi among them) drop a fast screen to half rate when untouched: most frames take two refreshes though the work fit in one */
  /* or the screen was already slowed when the run began: the page has seen it faster (PACE.base, the shortest frame since it opened) */
  const snapHz=r=>{let best=r;for(const h of[30,48,50,60,72,75,90,100,120,144,165,240])if(Math.abs(h-r)/h<.08)best=h;return Math.round(best)};
  const topHz=()=>{const m=FR.maxHz();return m?snapHz(m):0};
  function halved(b,H){const T=topHz();if(T>=90&&H<T*.75)return true;if(H<90)return false;const S=b.S.filter(s=>s.rec.length),iv=[].concat(...S.map(s=>s.rec)),wk=[].concat(...S.map(s=>s.work)),two=2000/H;let n=0;
    for(let i=0;i<iv.length;i++)if(Math.abs(iv[i]-two)<1.6&&wk[i]<1000/H*.8)n++;return iv.length>60&&n/iv.length>.4}
  function renderer(){if(gpu!=null)return gpu;gpu='';try{const c=document.createElement('canvas').getContext('webgl'),x=c&&c.getExtension('WEBGL_debug_renderer_info');if(x)gpu=String(c.getParameter(x.UNMASKED_RENDERER_WEBGL)||'').replace(/\s*\(0x[0-9a-f]+\)/ig,'').slice(0,80);const l=c&&c.getExtension('WEBGL_lose_context');if(l)l.loseContext()}catch(er){}return gpu}
  function results(b){const S=b.S.filter(s=>s.rec.length>30),all=[].concat(...S.map(s=>s.rec)),work=[].concat(...S.map(s=>s.work)),H=hz(all,b.hzRec),avg=avgF(all),low=1000/pct(all,.99),worst=Math.max(...all),wk=mean(work),budget=wk/(1000/H)*100,
      tgt=Math.min(H,60),cls=avg>=tgt*.92&&low>=tgt*.6?'':avg>=30?'mid':'low',lv=GFX.lv;
    const verdict=cls===''?'Smooth.':cls==='mid'?'Playable.':'Slow.',tip=cls!==''&&lv>0?'A lower Graphics setting will run faster.':cls===''&&lv<3&&budget<45?'There is room for a higher Graphics setting.':cls===''?'This screen gets every frame it can show.':'';
    if(!res){res=document.createElement('section');res.className='screen dim';res.id='sBench';res.hidden=true;res.innerHTML='<div class="panel" id="benchPanel"></div>';$('stage').appendChild(res)}
    const P=res.firstElementChild,mx=Math.max(H,...S.map(s=>avgF(s.rec))),f0=n=>String(Math.round(n)),f1=n=>n.toFixed(1),dpr=window.devicePixelRatio||1;
    const dev=`${LT('Graphics')}: ${LT(GFX.NAMES[lv]||'Classic')} · ${LT('picture')} ${cv.width} × ${cv.height} · ${LT('screen')} ${Math.round(innerWidth*dpr)} × ${Math.round(innerHeight*dpr)} (×${f1(dpr)})`+(renderer()?' · '+renderer():'');
    P.innerHTML=`<button class="btn ghost sm xbtn" id="bBenchC">Close</button><h2>Benchmark</h2>
      <div class="bhead"><div class="big"><b translate="no">${f0(avg)}</b><span>average FPS</span></div><div class="facts">
        <div><b translate="no">${f0(low)}</b><span>1% low FPS</span></div><div><b translate="no">${f1(worst)} ms</b><span>slowest frame</span></div>
        <div><b translate="no">${f1(wk)} ms</b><span>work in a frame</span><small translate="no">${f0(budget)}%</small></div><div><b translate="no">${H} Hz${topHz()>H*1.3?' / '+topHz():''}</b><span>screen refresh</span></div></div></div>
      <p class="bverd ${cls}"><b>${verdict}</b> <span>${tip}</span></p>${halved(b,H)?'<p class="bverd mid"><span>Your phone lowered the screen to half its refresh rate during the run (to save power while nothing was touched), so frames waited for it. Touch the screen now and then, or give the game the highest refresh rate in the phone\x27s display or game settings.</span></p>':''}
      <div class="bshots">${S.map(s=>{const a=avgF(s.rec),l=1000/pct(s.rec,.99),c=a>=tgt*.92?'':a>=30?'mid':'low';return `<div class="bsh"><span class="nm">${esc(LN0(s))}</span><span class="rl">${rule(s)}</span><i><u class="${c}" style="width:${(a/mx*100).toFixed(1)}%"></u><s style="left:${(l/mx*100).toFixed(1)}%"></s></i><b translate="no">${f0(a)}</b></div>`}).join('')}</div>
      <p class="bdev" translate="no">${esc(dev)}</p>
      <div class="brow"><span class="lab">Graphics</span><div class="seg" id="benchGfx"></div></div>
      <div class="brow"><button class="btn" id="bBenchR">Run again</button><button class="btn ghost" id="bBenchCp">Copy results</button>${b.broken==='stopped'?'<span class="lab">Stopped early</span>':b.broken==='hidden'?'<span class="lab">The page was hidden, so it stopped early</span>':b.broken==='error'?'<span class="lab">Stopped early</span>':''}</div>`;
    const seg=P.querySelector('#benchGfx'),no=!GFX.probe(),draw=()=>{seg.innerHTML='';const lvs=no?[0]:GFX.NAMES.map((n,i)=>i);for(const i of lvs){const x=document.createElement('button');x.textContent=GFX.NAMES[i];if(i===(no?0:GFX.level()))x.className='on';x.onclick=()=>{SFX.click();GFX.set(i);draw()};seg.appendChild(x)}};draw();
    P.querySelector('#bBenchC').onclick=()=>{SFX.click();res.hidden=true};
    P.querySelector('#bBenchR').onclick=()=>{SFX.unlock();SFX.click();start()};
    const txt=[LT('Benchmark')+' — Holdfast',`${LT('average FPS')}: ${f0(avg)} · ${LT('1% low FPS')}: ${f0(low)} · ${LT('slowest frame')}: ${f1(worst)} ms · ${LT('work in a frame')}: ${f1(wk)} ms (${f0(budget)}%) · ${LT('screen refresh')}: ${H} Hz`,
      ...S.map(s=>`${LN0(s)} (${LT(rule(s))}): ${f0(avgF(s.rec))} FPS, 1% ${f0(1000/pct(s.rec,.99))}`),dev,navigator.userAgent].join('\n');
    P.querySelector('#bBenchCp').onclick=()=>{SFX.click();const ok=()=>note('Results copied.');try{navigator.clipboard.writeText(txt).then(ok,()=>copyOld(txt)&&ok())}catch(er){if(copyOld(txt))ok()}};
    res.hidden=false}
  /* a shot's road under its own name in its own world */
  function LN0(s){const d0=DEAD;DEAD=!!s.dead;const n=LN(LVL(s.li));DEAD=d0;return n}
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  function copyOld(t){try{const a=document.createElement('textarea');a.value=t;a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.select();const ok=document.execCommand('copy');a.remove();return ok}catch(er){return false}}
  document.addEventListener('visibilitychange',()=>{if(B&&document.hidden)B.broken='hidden'});
  addEventListener('keydown',ev=>{if(B&&ev.key==='Escape'){ev.preventDefault();stop()}},true);
  return{start,stop,frame,after,get on(){return!!B},get rate(){return B?B.rate:1},get idle(){return!!B&&(B.st==='intro'||B.st==='cut')},get last(){return last}}})();

Lang.add(String.raw`
;; ---------- the frame counter and the benchmark ----------
Frame counter
帧率显示

Frames a second: in full at the top, or small in the corner
每秒帧数：在顶部完整显示，或在角落小字显示

Small
小

Benchmark
性能测试

A trailer of about a minute: every road, the horde, spells and bosses, measured with your graphics setting
约一分钟的预告片：每条道路、敌群、法术与首领，按你当前的画面设置测量

Run
开始

Stop
停止

The Hollowing
空洞之变

The last stand
最后一战

By day
白昼

By night
夜晚

In the storm
风暴之中

Under the blood moon
血月之下

Everything at once
倾巢而出

The road ends at your walls.
道路的尽头，是你的城墙。

average FPS
平均帧率

1% low FPS
1% 最低帧率

slowest frame
最慢一帧

work in a frame
每帧运算

screen refresh
屏幕刷新率

Smooth.
流畅。

Playable.
可以玩。

Slow.
偏慢。

A lower Graphics setting will run faster.
调低画面设置会更流畅。

There is room for a higher Graphics setting.
还有余力，可以调高画面设置。

This screen gets every frame it can show.
屏幕能显示的每一帧都跑满了。

Run again
再测一次

Copy results
复制结果

Results copied.
结果已复制。

Stopped early
提前停止

The page was hidden, so it stopped early
页面被切到后台，测试提前停止

The benchmark stopped: the page was hidden.
性能测试已停止：页面被切到后台。

picture
画面

screen
屏幕
`);
Lang.add(String.raw`
;; ---------- Settings: the graphics row's line ----------
Effects, and how often towers, heroes and bosses are redrawn: lower runs faster
特效，以及塔、英雄和首领每秒重画的次数：越低越流畅
`);
Lang.add(String.raw`
;; ---------- the benchmark: a phone that halves its screen's rate when nothing is touched ----------
Your phone lowered the screen to half its refresh rate during the run (to save power while nothing was touched), so frames waited for it. Touch the screen now and then, or give the game the highest refresh rate in the phone's display or game settings.
测试期间手机把屏幕刷新率降到了一半（没有触碰屏幕时为了省电），所以画面要等屏幕刷新。测试时偶尔点一下屏幕，或在手机的显示或游戏设置里给本游戏最高刷新率。
`);
Lang.add(String.raw`
;; ---------- Settings: the frame rate ----------
Frame rate
帧率

Save battery 30
省电 30

Normal 60
标准 60

Max 120
最高 120

Max
最高

Lower keeps the phone cooler and saves battery. Max runs as fast as your screen and heats the phone up. The benchmark always runs at Max.
越低手机越凉、越省电。最高跟随屏幕的刷新率，手机会发热。性能测试总是以最高帧率运行。

Max: as fast as your screen. The phone heats up and the battery drains faster. The benchmark always runs at Max.
最高：跟随屏幕的刷新率。手机会发热，耗电也更快。性能测试总是以最高帧率运行。

Your screen shows at most 60 frames a second, so Max would be the same as Normal. The benchmark always runs as fast as it can.
你的屏幕每秒最多显示 60 帧，所以最高与标准相同。性能测试总是尽可能快地运行。
`);
