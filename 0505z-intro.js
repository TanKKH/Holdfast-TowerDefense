/* ================= road info badges, golden-site reminder, the hide on every trial, the earned Sandbox =================
   info badges: a teal "i" badge under the new-enemy badges (0505g-cards.js) for the road's own idea and its engine for hire; tapping pauses,
     glides the camera to the thing (rbFocus), spotlights it and shows a card. A read card never returns in either world (Save.data.seen keys
     'rc:f:'+road, 'rc:e:'+engine); Unlock everything clears them (ncReset).
   engine: until first hired on this device (seen 'eh:'+kind) it fires one free shot about 4 s into the second wave. Not in a camp or a
     chronicle: the mark is per device, so the battle would not run the same everywhere.
   golden site: from the third wave, an untapped road tower in ruins gets a gold arrow (held at the screen edge when off screen) and a badge.
   hide: the Hunter's hide and the Rime spire stand on every trial and in the dead world; by night the hide keeps its full reach.
   Sandbox: locked (a nameless "?") until the dawn and every side stage are won. The first time it opens: a congratulations card, the end
     credits unless they already rolled this run, and a "!" until first played. Save.data.sb and HFDEV.on() also open it */

/* ---------- the hide and the spire on every trial ---------- */
for(const k of['vale','frost']){const L=LV(k);if(L)L.spTrials=null;if(typeof MAPS!=='undefined'&&MAPS[k])MAPS[k].spTrials=null}
const rbNight=()=>!!(G.mod&&G.mod.vis==='night'&&!G.dead);
{const r0=reachK;reachK=t=>{const r=r0(t);return t&&t.type==='hide'&&rbNight()?r/RULES.night.range:r}}
{const r0=renderTower;renderTower=function(c,t){r0.apply(this,arguments);if(t.type!=='hide'||!rbNight()||t.dead||t.buildT<1)return;
  const top=t.def.top[0]*(t.lms||1),x=t.x+15,y=t.y-top*.55,fl=.85+.1*Math.sin(G.time*9+t.ph)+.05*Math.sin(G.time*23);c.save();c.globalCompositeOperation='lighter';
  const g=c.createRadialGradient(x,y,2,x,y,46*fl);g.addColorStop(0,'rgba(255,214,120,.85)');g.addColorStop(.25,'rgba(255,170,70,.35)');g.addColorStop(1,'rgba(255,150,50,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,46*fl,0,TAU);c.fill();c.restore();
  c.fillStyle='#2b2130';c.fillRect(x-3.5,y-6,7,11);c.fillStyle=`rgba(255,${200+30*fl|0},120,1)`;c.fillRect(x-2,y-4,4,7);c.fillStyle='#2b2130';c.fillRect(x-1,y-9,2,3)}}
{const t0=trialLines;trialLines=function(L,ti){const o=t0(L,ti),tr=L.trials&&L.trials[ti];if(L.special&&L.special[2]==='hide'&&tr&&tr.vis==='night')o.unshift("The Hunter's lantern burns: the hide sees as far by night");return o}}

/* ---------- where each road's own idea is, for the camera ---------- */
function rbFocus(L){try{
  if(L.cover&&L.cover.length){const c=L.cover[0],P=L.P[c.path];if(P){pathAt(P,P.len*(c.f0+c.f1)/2,TMP);return{x:TMP.x,y:TMP.y,r:210}}}
  if(L.fork)return{x:L.fork.x,y:L.fork.y,r:150};
  if(L.gates&&L.gates.length&&L.gates[0].ax!=null){const g=L.gates[0];return{x:g.ax,y:g.ay,r:140}}
  const b=G.spots&&G.spots.find(s=>s.kind==='bell');if(b)return{x:b.x,y:b.y-20,r:120};
  if(L.ring&&L.special)return{x:L.special[0],y:L.special[1],r:190}}catch(e){}return null}
const rbOK=()=>G.mode==='play'&&!G.sandbox&&!G.demo&&!(typeof HF_CHRON!=='undefined'&&HF_CHRON);
const RB_INFO='<svg viewBox="0 0 40 40"><path d="M7 9l8-3 10 3 8-3v25l-8 3-10-3-8 3z" fill="#f1e2b8" stroke="#2b2130" stroke-width="2" stroke-linejoin="round"/><path d="M15 6v25M25 9v25" stroke="#2b2130" stroke-width="1.6" opacity=".45"/><path d="M20 12c-3.3 0-5.6 2.4-5.6 5.4 0 4 5.6 9.6 5.6 9.6s5.6-5.6 5.6-9.6c0-3-2.3-5.4-5.6-5.4z" fill="#e8574b" stroke="#2b2130" stroke-width="1.8"/><circle cx="20" cy="17.4" r="2" fill="#fff6d6"/></svg>';
/* a picture scaled to fit its circle whole */
function rbPic(html,size){const d=document.createElement('span');d.className='rbpic';d.style.width=d.style.height=size+'px';d.innerHTML=html;return d}

/* ---------- the badges ---------- */
function rbBadge(id,pic,label,item){if(!rbOK())return;const box=ncBox();if(box.querySelector(`[data-rb="${id}"]`))return;const b=document.createElement('button');b.className='ncb nci';b.dataset.rb=id;
  b.setAttribute('aria-label',label);b.appendChild(pic);b.appendChild(document.createElement('i')).textContent='i';
  b.onclick=ev=>{ev.stopPropagation();SFX.click();b.remove();if(item.key){const s=ncSeen();if(s){s[item.key]=1;Save.store()}}if(item.onTap)item.onTap();ncShow({info:item})};box.appendChild(b);return b}
/* the road's own idea: a badge until read, the toast after */
function rbFeature(L){const F=LF(L);if(!F)return false;const s=ncSeen(),key='rc:f:'+L.id;
  if(s&&!s[key]&&rbOK()){rbBadge('f',rbPic(RB_INFO,50),F[0],{key,kick:'On this road',name:F[0],text:F[1],pic:()=>rbPic(RB_INFO,96),at:rbFocus(L)});return true}
  UI.toast(rbPic(RB_INFO,46),F[0],F[1],'Only on this road');return true}
function rbEngine(){const E=G.engine;if(!E||E.demo)return false;const s=ncSeen(),key='rc:e:'+E.kind;if(!s||s[key]||!rbOK())return true;
  rbBadge('e',engineIcon(E.kind,56),engineName(E),{key,kick:'For hire on this road',name:engineName(E),text:engineWhat(E),foot:`Tap it, then the road: ${E.price} gold a shot.`,pic:()=>engineIcon(E.kind,120),at:{x:E.x,y:E.y-E.def.h*.45,r:E.kind==='barge'?150:110}});return true}

/* ---------- the card: the thing lit in a dark screen, the camera on it, the card beside it ---------- */
const RBC={raf:0,back:null};
/* what the last card left: the camera glides back, the spotlight and the side go (also called by 0505zb-polish.js's cards) */
function rbCardReset(){const w=ncWrap();cancelAnimationFrame(RBC.raf);w.classList.remove('nciL','nciR','nkw');w.style.background='';
  if(RBC.back){const b=RBC.back;RBC.back=null;if(typeof camGlide==='function')camGlide(b.x,b.y)}return w}
{const n0=ncNext;ncNext=function(){const w=rbCardReset();
  const it=NCARD.q[0];if(!it||!it.info)return n0.apply(this,arguments);NCARD.q.shift();const I=it.info;
  NCARD.open=it;if(!ncCamp()&&G.mode==='play'&&!G.paused){G.paused=true;NCARD.held=true}
  const p=document.createElement('div');p.className='ncp nci';const add=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;p.appendChild(e);return e};
  add('small','k',LT(I.kick));const pic=I.pic();pic.classList.add('big');p.appendChild(pic);add('h3','',I.name);if(I.role)add('div','role',I.role);add('p','',I.text);if(I.foot)add('p','foot',I.foot);
  const b=add('button','btn','Got it');b.onclick=ev=>{ev.stopPropagation();SFX.click();ncNext()};if(NCARD.q.length)add('span','n',`1 / ${NCARD.q.length+1}`);
  w.innerHTML='';w.appendChild(p);w.hidden=false;try{b.focus({preventScroll:true})}catch(e){}
  const A=I.at;if(!A)return;
  /* the camera glides so the thing sits at a third of the screen, the card on the other side */
  const z=CAM.z,c0={x:CAM.x,y:CAM.y},cx=CAM.x+VW/(2*z),cy=CAM.y+H/(2*z);let left=camS(A.x,A.y).x>VW*.5;
  const tgt=L=>({x:clamp(A.x-VW*(L?.7:.3)/z,-OX,Math.max(-OX,FW+OX-VW/z)),y:clamp(A.y-H*.5/z,0,Math.max(0,FH-H/z))});let T=tgt(left);
  if(((A.x-T.x)*z>VW*.5)!==left){left=!left;T=tgt(left)}   /* clamped at an edge: the card goes where the thing is not */
  w.classList.add(left?'nciL':'nciR');RBC.back={x:cx,y:cy};const t0=performance.now();
  const step=now=>{if(NCARD.open!==it)return;const u=REDUCED?1:Math.min(1,(now-t0)/600),e=u*u*(3-2*u);CAM.gx=CAM.gy=null;CAM.x=lerp(c0.x,T.x,e);CAM.y=lerp(c0.y,T.y,e);camClamp();
    const s=camS(A.x,A.y),r=A.r*CAM.z;w.style.background=`radial-gradient(circle at ${(s.x/VW*100).toFixed(2)}% ${(s.y/H*100).toFixed(2)}%,rgba(8,10,24,0) ${r*.55}px,rgba(8,10,24,.25) ${r*.8}px,rgba(8,10,24,.72) ${r*1.15}px)`;
    if(u<1)RBC.raf=requestAnimationFrame(step)};RBC.raf=requestAnimationFrame(step)}}
{const r0=ncReset;ncReset=function(){const s=ncSeen();if(s)for(const k in s)if(/^(rc|eh):/.test(k))delete s[k];return r0.apply(this,arguments)}}

/* ---------- the gold arrow: over the golden site from the third wave, over the engine after its free shot ---------- */
const RBM={el:null};
function rbMark(){let m=RBM.el;if(!m||!m.isConnected){m=RBM.el=document.createElement('div');m.id='rbMark';m.hidden=true;m.innerHTML='<i></i><b></b>';$('hud').appendChild(m)}return m}
function rbMarkAt(){const q=G.rbHint;if(!RBM.el&&!q)return;const m=rbMark();if(!q||G.mode!=='play'||G.over||NCARD.open){m.hidden=true;return}
  const s=camS(q.x,q.y),pad=46,x=clamp(s.x,pad,VW-pad),y=clamp(s.y,pad+40,H-pad-30),out=x!==s.x||y!==s.y;
  m.hidden=false;m.style.left=(x/VW*100)+'%';m.style.top=(y/H*100)+'%';m.classList.toggle('out',out);
  m.firstChild.style.transform=out?`rotate(${(Math.atan2(s.y-y,s.x-x)*180/Math.PI-90).toFixed(1)}deg)`:'';const lb=LT(q.label);if(m.lastChild.textContent!==lb)m.lastChild.textContent=lb}
{const r0=render;render=function(){r0.apply(this,arguments);try{rbMarkAt()}catch(e){}}}

/* the golden site: from the third wave, if it is still in ruins and nobody has tapped it */
function rbSite(){const p=G.plots.find(q=>q.special&&q.ruin&&!q.toll);return p}
function rbSiteTick(){if(!rbOK()||G.rbSiteDone)return;const p=rbSite();if(!p){G.rbSiteDone=true;if(G.rbHint&&G.rbHint.site)G.rbHint=null;return}
  if(G.sel&&G.sel.plot===p){G.rbSiteDone=true;if(G.rbHint&&G.rbHint.site)G.rbHint=null;const b=document.querySelector('#ncBadges [data-rb="s"]');if(b)b.remove();return}
  if(G.wave<2||G.rbHint)return;const k=p.ruin,hrt=G.L.ring&&k==='font',nm=hrt?(G.dead?'The Black Heart':'Heart of the Mountain'):NM(TOWERS[k],0),top=(TOWERS[k].top[0]||60)*(typeof ruScale==='function'?ruScale(p):1);
  G.rbHint={x:p.x,y:p.y-top-24,label:'Golden site: tap to repair',site:true};
  rbBadge('s',towerIcon(k,1,56),nm,{kick:'Golden site',name:nm,role:hrt?'Reaches the whole ring with a slow, heavy throw':DWT(TOWERS[k].role),text:'It lies in ruins on its golden site. Tap it, then Repair, and it fights for you.',pic:()=>towerIcon(k,1,120),at:{x:p.x,y:p.y-top*.4,r:110}})}

/* ---------- the engine's free shot ---------- */
{const f0=engineFire;engineFire=function(E){const s=ncSeen();if(s&&!s['eh:'+E.kind]){s['eh:'+E.kind]=1;Save.store()}if(G.rbHint&&G.rbHint.eng)G.rbHint=null;return f0.apply(this,arguments)}}
{const t0=engineTick;engineTick=function(E,dt){const n=G.projs.length;t0.apply(this,arguments);if(E.freeK>0)for(let i=n;i<G.projs.length;i++){const p=G.projs[i];if(p.k==='bomb'||p.k==='boulder'){p.dmg*=E.freeK;E.freeK=0}}}}
function rbFreeTick(){const E=G.engine;if(!E||!G.rbFree||G.wave!==1||G.waveT<4)return;let tg=null;
  for(const e of G.enemies){if(e.dead||e.pre||e.def.fly||e.under||!inFan(e.x,e.y))continue;if(!tg||e.d>tg.d)tg=e}if(!tg)return;
  G.rbFree=false;E.target={x:tg.x,y:tg.y};if(E.kind==='barge'){E.volley.push({t:0,k:1,x:tg.x,y:tg.y});E.q.load=1}else{E.armT=0;E.q.loaded=true;E.freeK=.5}
  text('A free shot',E.x,E.y-E.def.h-34,'#ffe08a',20);if(!G.rbHint||!G.rbHint.site)G.rbHint={x:E.x,y:E.y-E.def.h*.35,label:'Tap it to hire',eng:true,until:G.time+7}}
{const u0=update;update=function(dt){u0(dt);if(G.mode!=='play'||G.paused||G.over)return;try{rbSiteTick();rbFreeTick();if(G.rbHint&&G.rbHint.until&&G.time>G.rbHint.until)G.rbHint=null}catch(e){if(!rbFreeTick.err){rbFreeTick.err=1;console.error(e)}}}}
{const s0=setupLevel;setupLevel=function(i,demo,ti,sandbox){const r=s0.apply(this,arguments);G.rbHint=null;G.rbSiteDone=false;const E=G.engine,s=ncSeen();
  G.rbFree=!!(E&&!demo&&!sandbox&&s&&!s['eh:'+E.kind]&&!(typeof CAMP!=='undefined'&&CAMP.on)&&!(typeof HF_CHRON!=='undefined'&&HF_CHRON));return r}}

/* ---------- the Sandbox: earned with the dawn and every side story ---------- */
const sbWon=()=>{const d=Save.data;if(!d||d.dead!==2||!SIDE.length)return false;return SIDE.every(L=>{const r=d.side&&d.side[L.id];return!!(r&&r.s&&r.s[0]>0)})};
const sbOpen=()=>!!(Save.data.sb||(typeof HFDEV!=='undefined'&&HFDEV.on())||sbWon());
let SB_CRED0=null;   /* whether the credits had rolled when the game opened (set once everything is loaded: Save lives in 05-ui.js) */
function sbPanel(id,html){let w=$(id);if(!w){w=document.createElement('div');w.id=id;w.className='sbx';$('sSelect').appendChild(w)}w.innerHTML=`<div class="sbp">${html}</div>`;w.hidden=false;
  w.onpointerdown=ev=>ev.stopPropagation();return w}
/* locked it is a mystery: no name, no count (no spoilers) */
const SB_Q='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#2a2f55" stroke="#c9a24a" stroke-width="1.6"/><path d="M9 9.2a3 3 0 115 2.2c-1.2.8-2 1.4-2 2.9" fill="none" stroke="#ffe08a" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="17.6" r="1.4" fill="#ffe08a"/></svg>';
function sbLockCard(){const w=sbPanel('sbLock',`<small class="k">${LT('Locked')}</small><span class="sbi">${SB_Q}</span><h3>???</h3><p>${LT('Something waits here for those who see the war through to its very end.')}</p><button class="btn">${LT('Got it')}</button>`);
  w.querySelector('.btn').onclick=()=>{SFX.click();w.hidden=true}}
function sbCongrats(){const d=Save.data;d.seen.sbWon=1;d.seen.sbNew=1;Save.store();const rolled=d.credRolled&&!SB_CRED0;
  const w=sbPanel('sbCong',`<small class="k">${LT('Congratulations')}</small><span class="sbi">${MAP_ICO.bSand}</span><h3>${LT('Every road holds')}</h3><p>${LT('The dawn has come and every side story is told. Thank you for playing, Quartermaster.')}</p><p class="ok">${LT('The Sandbox is open: build anything on any road, and nothing can be lost.')}</p><button class="btn">${LT(rolled?'Got it':'Roll the credits')}</button>`);
  w.querySelector('.btn').onclick=()=>{SFX.click();w.hidden=true;sbMarks();if(!rolled)UI.rollReplay()};SFX.upgrade()}
function sbMarks(){const b=$('bSand');if(!b)return;b.hidden=false;const op=sbOpen();b.classList.toggle('sblk',!op);b.classList.toggle('dot',op&&!!Save.data.seen.sbNew);
  const nm=LT(op?'Sandbox':'Locked');b.title=nm;b.setAttribute('aria-label',nm);const ml=b.querySelector('.ml');if(ml)ml.textContent=op?(typeof MAP_LBL!=='undefined'?MAP_LBL.bSand:'Sandbox'):'???';
  const mi=b.querySelector('.mi');if(mi){if(!op&&!mi.dataset.q){mi.dataset.q=mi.innerHTML;mi.innerHTML=SB_Q}else if(op&&mi.dataset.q){mi.innerHTML=mi.dataset.q;delete mi.dataset.q}}}
queueMicrotask(()=>{if(typeof UI==='undefined')return;SB_CRED0=!!(Save.data&&Save.data.credRolled);
  const s0=UI.select;UI.select=function(){const r=s0.apply(this,arguments);try{sbMarks();if(sbWon()&&!Save.data.seen.sbWon)setTimeout(()=>{if(!$('sSelect').hidden&&!Save.data.seen.sbWon)sbCongrats()},450)}catch(e){console.error(e)}return r};
  const b=$('bSand');if(b)b.onclick=()=>{SFX.unlock();SFX.click();if(!sbOpen()){sbLockCard();return}if(Save.data.seen.sbNew){Save.data.seen.sbNew=0;Save.store();sbMarks()}UI.go(()=>UI.play(0,0,true,'day'))}});

(()=>{const st=document.createElement('style');st.textContent=`
.ncb.nci{border-radius:18px;border-color:#7fd6e6;background:radial-gradient(circle at 40% 30%,#2f7f8f,#12364a);display:grid;place-items:center}
.ncb.nci canvas,.ncb.nci .rbpic{width:52px;height:52px;border-radius:12px}
.ncb.nci i{background:linear-gradient(#ffe08a,#c9962e);border-color:#2a1c05;color:#2a1c05;font-family:Georgia,serif;font-style:italic}
.ncb.nci::after{border-radius:22px;border-color:rgba(127,214,230,.85)}
.rbpic{display:grid;place-items:center;flex:none}.rbpic svg{width:82%;height:82%}
.toast .rbpic{width:56px;height:56px;border-radius:50%;background:radial-gradient(#2f7f8f,#12364a);border:2px solid var(--brass)}
#ncCard.nciL,#ncCard.nciR{z-index:40}
#ncCard.nciR{place-items:center end;padding-right:4%}#ncCard.nciL{place-items:center start;padding-left:4%}
#ncCard.nciL .ncp,#ncCard.nciR .ncp{width:440px}
.ncp.nci{border-color:#7fd6e6;background:linear-gradient(#173f4ef7,#0d1d2af7)}
.ncp.nci .k{color:#7fd6e6}
.ncp.nci .big{width:120px;height:120px;border-color:#7fd6e6;background:radial-gradient(circle at 40% 30%,#2f7f8f,#12364a);object-fit:contain}
.ncp.nci .rbpic.big svg{width:74%;height:74%}
body.dead .ncb.nci,body.dead .ncp.nci .big{background:radial-gradient(#5a1a20,#16070a);border-color:#e6a06a}
body.dead .ncp.nci{background:linear-gradient(#34101af7,#140609f7);border-color:#e6a06a}body.dead .ncp.nci .k{color:#e6a06a}
#rbMark{position:absolute;z-index:4;pointer-events:none;transform:translate(-50%,-100%);display:flex;flex-direction:column-reverse;align-items:center;gap:2px;zoom:var(--z)}
#rbMark i{width:30px;height:34px;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 30 34'%3E%3Cpath d='M9 2h12v14h7L15 32 2 16h7z' fill='%23ffd24d' stroke='%232a1c05' stroke-width='2.6' stroke-linejoin='round'/%3E%3C/svg%3E") center/contain no-repeat;filter:drop-shadow(0 0 6px rgba(255,210,80,.9));animation:rbBob .9s ease-in-out infinite alternate}
#rbMark.out i{animation:none}
#rbMark b{padding:3px 10px 4px;border-radius:10px;background:rgba(20,16,30,.85);border:2px solid #c9a24a;color:#ffe08a;font:800 14px/1.1 var(--ui);white-space:nowrap}
@keyframes rbBob{to{transform:translateY(-9px)}}
#bSand.sblk .mi{position:relative}
#bSand.sblk .mi::after{content:'';position:absolute;right:-4px;bottom:-4px;width:24px;height:24px;border-radius:50%;background:#20243f url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Crect x='5' y='10.5' width='14' height='10' rx='2' fill='%23ffe08a' stroke='%232a1c05' stroke-width='1.6'/%3E%3Cpath d='M8.5 10.5V8a3.5 3.5 0 017 0v2.5' fill='none' stroke='%23ffe08a' stroke-width='2.2'/%3E%3C/svg%3E") center/18px no-repeat;border:2px solid #c9a24a}
#bSand.sblk .ml{opacity:.75}
.sbx{position:absolute;inset:0;z-index:30;display:grid;place-items:center;background:rgba(8,10,24,.6)}
.sbx[hidden]{display:none}
.sbp{zoom:var(--z);width:min(500px,86vw);padding:18px 26px 22px;border-radius:16px;text-align:center;color:var(--ivory);background:linear-gradient(#2c3466f7,#161a33f7);border:3px solid var(--brass);box-shadow:0 8px 0 rgba(0,0,0,.4);animation:popin .2s both}
.sbp .k{display:block;font-size:14px;font-weight:800;letter-spacing:2px;text-transform:uppercase;color:#ffe08a}
.sbp .sbi{display:grid;place-items:center;width:96px;height:96px;margin:8px auto 4px;border-radius:50%;background:radial-gradient(circle at 35% 28%,#3a4378,#161a33);border:3px solid var(--brass)}
.sbp .sbi svg{width:64px;height:64px}
#sbLock .sbi svg{width:72px;height:72px}
.sbp h3{margin:4px 0 8px;font:800 32px/1 var(--display);color:#ffe08a}
.sbp p{margin:0 0 10px;font-size:16.5px;line-height:1.3;text-wrap:balance}.sbp p.ok{color:#a8ec7f;font-weight:800}
.sbp ul{margin:0 0 14px;padding:0;list-style:none;display:flex;flex-direction:column;gap:6px;align-items:center}
.sbp li{padding:3px 12px 4px;border-radius:9px;background:#0f1227;font-size:15px;font-weight:800;color:var(--mist)}.sbp li.ok{color:#a8ec7f}
.sbp li::before{content:'✗ ';color:#ff9b8c}.sbp li.ok::before{content:'✓ ';color:#a8ec7f}
#sbCong .sbp{border-color:#ffe08a;box-shadow:0 8px 0 rgba(0,0,0,.4),0 0 40px rgba(255,214,110,.45)}
body.dead .sbp{background:linear-gradient(#34101af7,#140609f7)}
@media (prefers-reduced-motion:reduce){#rbMark i{animation:none}}`;document.head.appendChild(st)})();

Lang.add(String.raw`
On this road
这条路上

For hire on this road
本关可雇用

Golden site
金色地基

Tap it, then the road: {} gold a shot.
点它，再点道路：每发{}金币。

Golden site: tap to repair
金色地基：点击修复

It lies in ruins on its golden site. Tap it, then Repair, and it fights for you.
它在金色地基上成了废墟。点它，再点修复，它就为你作战。

A free shot
免费一发

Tap it to hire
点它雇用

The Hunter's lantern burns: the hide sees as far by night
猎人的灯笼亮着：夜里小屋也看得一样远

Locked
未解锁

Something waits here for those who see the war through to its very end.
这里有样东西，留给把整场战争打到最后的人。

Congratulations
恭喜

Every road holds
每条路都守住了

The dawn has come and every side story is told. Thank you for playing, Quartermaster.
黎明已至，每个支线故事都已讲完。感谢游玩，军需官。

The Sandbox is open: build anything on any road, and nothing can be lost.
沙盒已开放：在任何道路上随意建造，什么都不会输。

Roll the credits
播放片尾字幕
`);
