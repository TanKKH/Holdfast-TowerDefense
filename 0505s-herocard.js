/* ================= a card for a new hero, the last boss's fall seen up close, the crossing seen whole =================
     A new hero    a hero opened by a won road gets a card as the new towers do (0505g-cards.js): the portrait, the name and title, what the hero does
                   and the skill. It comes over the win screen a moment after it opens; on the last road, where the Hollowing (or the dawn) plays,
                   it waits for the map. One card a hero ever (Save.data.seen 'hc:'); heroes open the first time this runs are taken as seen (seen.hc0).
                   Test > Unlock everything shows them again (ncReset).
     The last boss when the last road's last boss falls and a crossing will follow, the camera goes to him (zoom 1.8) for his fall, holds three
                   seconds, and goes back to where it was if the road is not clear yet. When the win screen comes and the crossing starts, the camera
                   draws back from there until the whole field is in sight (CINE_OUT s), so the front is seen crossing all of it; the crossing's
                   front takes longer over a wider view (up to 1.5 times), and its later beats wait for it. Only the camera moves: nothing in the
                   battle changes, so a camp's two phones and a replay stay one battle. */

/* ---------- a new hero: the card ---------- */
function hcNew(){const s=Save.data&&Save.data.seen;if(!s||typeof HKEYS==='undefined')return[];
  if(!s.hc0){s.hc0=1;if(!s.cardsAgain)for(const k of HKEYS)if(heroOpen(k))s['hc:'+k]=1;Save.store()}
  return HKEYS.filter(k=>k!=='warden'&&HEROES[k]&&heroOpen(k)&&!s['hc:'+k])}
const HCARD={q:[],el:null};
function hcShow(list){for(const k of list)if(!HCARD.q.includes(k))HCARD.q.push(k);if(!HCARD.el||HCARD.el.hidden)hcNext()}
function hcNext(){let w=HCARD.el;if(!w){w=HCARD.el=document.createElement('div');w.id='hcCard';w.hidden=true;$('stage').appendChild(w);w.addEventListener('pointerdown',ev=>ev.stopPropagation())}
  const k=HCARD.q.shift();if(!k){w.hidden=true;w.innerHTML='';return}
  const s=Save.data.seen;s['hc:'+k]=1;Save.store();
  const D=HEROES[k],sk=HSK(D),p=document.createElement('div');p.className='ncp hcp';const add=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;p.appendChild(e);return e};
  add('small','k',LT('New hero'));const pic=heroPortrait(k,150);pic.className='big';p.appendChild(pic);add('h3','',LT(D.name));add('div','role',LT(DWT(D.title||'')));
  if(D.desc)add('p','',LT(DWT(D.desc)));if(sk)add('div','beat').innerHTML=`<b>${LT(sk.name)}.</b> ${LT(DWT(sk.text))}`;
  add('p','foot',LT('Choose your hero in the War Room.'));
  const b=add('button','btn',LT('Got it'));b.onclick=ev=>{ev.stopPropagation();SFX.click();hcNext()};if(HCARD.q.length)add('span','n',`1 / ${HCARD.q.length+1}`);
  w.innerHTML='';w.appendChild(p);w.hidden=false;if(SFX.upgrade)SFX.upgrade();try{b.focus({preventScroll:true})}catch(e){}}
addEventListener('keydown',ev=>{const w=HCARD.el;if(w&&!w.hidden&&(ev.key==='Escape'||ev.key==='Enter'||ev.key===' ')){ev.preventDefault();ev.stopImmediatePropagation();hcNext()}},true);
{const r0=ncReset;ncReset=function(){const s=Save.data&&Save.data.seen;if(s)for(const k in s)if(/^hc:/.test(k))delete s[k];return r0.apply(this,arguments)}}

/* ---------- the camera on its own: the last boss's fall, the whole field for the crossing ---------- */
const CINE={k:null,t:0,dur:1,hold:0,from:null,to:null,back:null},CINE_IN=.8,CINE_HOLD=3,CINE_BACK=.9,CINE_OUT=3.4,CINE_Z=1.8;
const cineEase=u=>u<.5?2*u*u:1-(-2*u+2)*(-2*u+2)/2;
const cineCross=()=>G.mode==='play'&&!G.sandbox&&!G.demo&&G.li===LEVELS.length-1&&(G.dead?Save.data.dead===1||G.testRev:!Save.data.dead);
const cineWhole=()=>Math.min(1,Math.max(VW/(FW+2*OX),H/FH));
function cineGo(k,cx,cy,z,dur,delay){CINE.k=k;CINE.t=-(delay||0);CINE.dur=REDUCED?.01:dur;CINE.hold=0;CINE.from={cx:CAM.x+VW/(2*CAM.z),cy:CAM.y+H/(2*CAM.z),z:CAM.z};CINE.to={cx,cy,z};CAM.tz=null}
function cineSet(cx,cy,z){CAM.z=z;CAM.x=cx-VW/(2*z);CAM.y=cy-H/(2*z);camClamp();World.zoom(z)}
function cineStep(dt){const C=CINE;if(!C.k)return;if(G.mode!=='play'){C.k=null;return}C.t+=dt;if(C.t<0)return;
  const u=Math.min(1,C.t/C.dur),s=cineEase(u),f=C.from,o=C.to,z=Math.exp(Math.log(f.z)+(Math.log(o.z)-Math.log(f.z))*s);cineSet(f.cx+(o.cx-f.cx)*s,f.cy+(o.cy-f.cy)*s,z);if(u<1)return;
  if(C.k==='boss'){C.hold+=dt;if(C.hold<CINE_HOLD)return;if(G.over){C.k=null;return}
    /* the road clear: the win screen is on its way, stay on him; else back to the player's own view */
    if(G.endT==null&&G.enemies.some(e=>!e.dead&&!e.out)){const b=C.back;cineGo('back',b.cx,b.cy,b.z,CINE_BACK)}return}
  C.k=null}
/* the last boss of the last road falls: no other boss walks or waits */
{const k0=kill;kill=function(e,reward){const was=e&&e.dead,r=k0.apply(this,arguments);
  try{if(!was&&e.dead&&e.def&&e.def.boss&&cineCross()&&!(typeof SIM!=='undefined'&&SIM.replay)&&G.wave===G.waves.length-1&&!G.enemies.some(o=>o!==e&&!o.dead&&o.def&&o.def.boss)&&!G.spawns.some(q=>{const D=EDEF(q.type);return D&&D.boss})){
    const back=CINE.k==='boss'||CINE.k==='back'?CINE.back:{cx:CAM.x+VW/(2*CAM.z),cy:CAM.y+H/(2*CAM.z),z:CAM.z};
    cineGo('boss',e.x,e.y-(e.def.h||40)*.4,Math.min(CAM_MAX,Math.max(CAM.z,CINE_Z)),CINE_IN);CINE.back=back}}catch(er){console.error(er)}
  return r}}
/* the crossing is set up from the view box it is given: the whole field, the view the camera is drawing back to */
function cineWholeBox(){const c={x:CAM.x,y:CAM.y,z:CAM.z},z=cineWhole();CAM.z=z;camLook(FW/2,FH/2);const b={x:CAM.x-40,y:CAM.y-40,w:VW/z+80,h:H/z+80};CAM.x=c.x;CAM.y=c.y;CAM.z=c.z;return b}
for(const k of['start','dawn']){const f0=Rev[k];Rev[k]=function(){const b0={x:VB.x,y:VB.y,w:VB.w,h:VB.h};Object.assign(VB,cineWholeBox());let r;try{r=f0.apply(this,arguments)}finally{Object.assign(VB,b0)}
  const rv=G.rev;if(rv&&rv.q&&!REDUCED){const m=clamp((rv.v1-rv.v0)/1200,1,1.5),extra=rv.dur*(m-1);rv.dur+=extra;for(const q of rv.q)if(q[0]>rv.t0+.5)q[0]+=extra}
  return r}}

queueMicrotask(()=>{if(typeof UI==='undefined')return;
  let last=performance.now();
  const tk0=UI.tick;UI.tick=function(){const r=tk0.apply(this,arguments);const n=performance.now(),dt=Math.min(.1,(n-last)/1000);last=n;try{cineStep(dt)}catch(e){CINE.k=null;console.error(e)}return r};
  /* the win screen: the camera stays where it was (end() looks back at the road's start), then draws back for the crossing; a new hero's card */
  const en0=UI.end;UI.end=function(won){const c={x:CAM.x,y:CAM.y,z:CAM.z},cross=won&&cineCross();const r=en0.apply(this,arguments);
    if(cross&&G.rev){CINE.k=null;CAM.x=c.x;CAM.y=c.y;CAM.z=c.z;World.zoom(c.z,true);camClamp();cineGo('out',FW/2,FH/2,cineWhole(),CINE_OUT,.5);
      /* cineGo takes the clamped centre; camLook's clamp on the whole field gives the same box cineWholeBox handed the crossing */}
    else CINE.k=null;
    if(won&&!G.sandbox&&!G.demo&&!(typeof HF_CHRON!=='undefined'&&HF_CHRON)){const nw=hcNew();if(nw.length&&!G.rev){const L=G.L;setTimeout(()=>{if(G.L===L&&!$('sEnd').hidden)hcShow(nw)},1500)}}
    return r};
  /* the map: a hero still waiting (won on the last road, or the card was never reached) */
  const se0=UI.select;UI.select=function(){const r=se0.apply(this,arguments);setTimeout(()=>{if(G.mode!=='select')return;const nw=hcNew();if(nw.length)hcShow(nw)},700);return r};
  const pl0=UI.play;UI.play=function(){CINE.k=null;const r=pl0.apply(this,arguments);if(!G.demo)hcNew();if(HCARD.el&&!HCARD.el.hidden){HCARD.q.length=0;hcNext()}return r}});

(()=>{const st=document.createElement('style');st.textContent=`
#hcCard{position:absolute;inset:0;display:grid;place-items:center;background:rgba(8,10,24,.6);pointer-events:auto;z-index:30}
#hcCard[hidden]{display:none}
.hcp .k{color:#ffe08a}.hcp .big{background:radial-gradient(#3a4a86,#161a33)}
body.dead .hcp .big{background:radial-gradient(#5a1a20,#16070a)}`;document.head.appendChild(st)})();

Lang.add(String.raw`
;; a new hero's card (0505s-herocard.js)
New hero
新英雄

Choose your hero in the War Room.
在战备室里选择你的英雄。
`);
