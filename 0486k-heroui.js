/* ================= heroes you play: the controls =================
   Three buttons over the portrait (#heroQ, #heroSkill, #heroR with its price; keys Q, E or 3, R). The quick skill aims itself on a tap, or goes where its
   button is dragged to. The paid skill asks twice. A tap on an enemy sends her at it; a held finger, W A S D or the arrows lead her; right-click moves her
   without choosing her first. All game actions go through heroMove / heroLead / heroFocus / heroQuick / heroSkill / heroPaid, which are orders (0503h). */
const HK_ICON={
  warden:{q:'<path d="M2 8h5M1 12h6M2 16h5" stroke="#cfe2ff" stroke-width="1.8" stroke-linecap="round"/><path d="M11 4h10v7c0 5-3 8-5 9-2-1-5-4-5-9z" fill="#2f62ad" stroke="#ffe08a" stroke-width="1.6" stroke-linejoin="round"/><path d="M16 8l1 2.2 2.3.3-1.7 1.6.4 2.3-2-1.1-2 1.1.4-2.3-1.7-1.6 2.3-.3z" fill="#ffd24d"/>',
    e:'<path d="M2 21h20" stroke="#5a3a10" stroke-width="2" stroke-linecap="round"/><path d="M4 18l-2-3M20 18l2-3M7 16l-2-4M17 16l2-4" stroke="#fff6d0" stroke-width="1.6" stroke-linecap="round"/><path d="M8 3h8v6c0 4-2 7-4 8-2-1-4-4-4-8z" fill="#2f62ad" stroke="#2b2130" stroke-width="1.5" stroke-linejoin="round"/><path d="M12 6l.9 2 2.2.3-1.6 1.5.4 2.2-1.9-1-1.9 1 .4-2.2-1.6-1.5 2.2-.3z" fill="#ffd24d"/>',
    r:'<path d="M6 2v20" stroke="#e8d0a0" stroke-width="2" stroke-linecap="round"/><path d="M6 3h13l-3 4 3 4H6z" fill="#2f62ad" stroke="#ffe08a" stroke-width="1.4" stroke-linejoin="round"/><path d="M11 5.2l.7 1.5 1.6.2-1.2 1.1.3 1.6-1.4-.8-1.4.8.3-1.6-1.2-1.1 1.6-.2z" fill="#ffd24d"/>'},
  mason:{q:'<path d="M3 21l8-8" stroke="#e8c48a" stroke-width="2.6" stroke-linecap="round"/><path d="M10 6l4-4 8 8-4 4z" fill="#8f96a4" stroke="#2b2130" stroke-width="1.5" stroke-linejoin="round"/><path d="M2 9c2-3 5-5 8-6M5 12c1-2 3-4 5-5" stroke="#cfe2ff" stroke-width="1.3" fill="none" stroke-linecap="round"/>',
    e:'<path d="M5 22V10l2.3-2 2.3 2 2.4-2 2.4 2 2.3-2 2.3 2v12z" fill="#e2d6bc" stroke="#2b2130" stroke-width="1.4" stroke-linejoin="round"/><path d="M10 22v-5h4v5" fill="#6b4a2a"/><path d="M12 6V1M9 4l3-3 3 3" stroke="#fff6d0" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    r:'<path d="M2 20h20v-4H2zM5 16v-4h7v4M12 16v-4h7v4M2 12h20V8H2z" fill="#c9bba0" stroke="#2b2130" stroke-width="1.3" stroke-linejoin="round"/><path d="M8.5 8V4h7v4" fill="#d9ccb0" stroke="#2b2130" stroke-width="1.3"/>'},
  hunter:{q:'<path d="M4 4l11 11" stroke="#e8d8b0" stroke-width="2.2" stroke-linecap="round"/><path d="M15 15l3 1-1-3z" fill="#cfd6e0" stroke="#2b2130" stroke-width="1"/><path d="M4 4l-1 3M4 4l3-1" stroke="#2b2130" stroke-width="1.6" stroke-linecap="round"/><path d="M14 20h8" stroke="#6b4a2a" stroke-width="2.2" stroke-linecap="round"/><path d="M17 17c1 2-1 3 0 4" stroke="#cfd6e0" stroke-width="1.2" fill="none"/>',
    e:'<path d="M5 2l3 14M12 1v15M19 2l-3 14" stroke="#e8d8b0" stroke-width="1.9" stroke-linecap="round"/><path d="M6 18l2 3 1-4zM11 18l1 3 1-3zM15 17l1 4 2-3z" fill="#cfd6e0" stroke="#2b2130" stroke-width=".9"/>',
    r:'<circle cx="12" cy="12" r="9" fill="none" stroke="#e8574b" stroke-width="2"/><circle cx="12" cy="12" r="5.5" fill="#ffd24d" stroke="#8a5a14" stroke-width="1.3"/><path d="M12 1v5M12 18v5M1 12h5M18 12h5" stroke="#e8574b" stroke-width="2" stroke-linecap="round"/>'},
  witch:{q:'<path d="M12 21c-5 0-8-3-8-7 0-5 6-6 6-10 3 2 3 5 2 7 2-1 3-3 3-5 3 3 3 6 2 9" fill="#ff8a2e" stroke="#2b2130" stroke-width="1.3" stroke-linejoin="round"/><path d="M12 19c-2 0-3-1-3-3 0-2 2-3 3-5 1 2 3 3 3 5s-1 3-3 3z" fill="#ffe08a"/><path d="M19 4l2-2M21 8h2" stroke="#ffb24a" stroke-width="1.5" stroke-linecap="round"/>',
    e:'<circle cx="15" cy="15" r="6" fill="#ff8a2e" stroke="#2b2130" stroke-width="1.4"/><path d="M11 11L2 2M13 9L6 1M9 13L1 6" stroke="#ffd27a" stroke-width="2" stroke-linecap="round"/><circle cx="14" cy="14" r="2.4" fill="#ffe08a"/>',
    r:'<path d="M12 9c-2-4-6-6-10-5 3 2 5 4 6 7-3 0-5 1-6 3 4 0 7 0 9 2 1 2 1 4 1 6 1-2 1-4 1-6 2-2 5-2 9-2-1-2-3-3-6-3 1-3 3-5 6-7-4-1-8 1-10 5z" fill="#ff8a2e" stroke="#2b2130" stroke-width="1.2" stroke-linejoin="round"/><circle cx="12" cy="10" r="1.6" fill="#ffe08a"/>'},
  keeper:{q:'<path d="M2 21h20" stroke="#3a4a6a" stroke-width="2" stroke-linecap="round"/><path d="M8 21v-7l-2-5M10 14l-1-7M12 14v-8M14 14l1-7M15 15l3-4" stroke="#e6dfc9" stroke-width="1.9" stroke-linecap="round" fill="none"/><path d="M8 21c0-3 7-3 7 0" fill="#e6dfc9" stroke="#2b2130" stroke-width="1"/>',
    e:'<path d="M2 21c1-8 5-12 10-12s9 4 10 12z" fill="#5f6a52" stroke="#2b2130" stroke-width="1.4" stroke-linejoin="round"/><path d="M9 21v-5c0-2 1.5-3 3-3s3 1 3 3v5" fill="#9fd8ff" stroke="#2b2130" stroke-width="1.2"/><path d="M12 7V1M8 8L6 3M16 8l2-5" stroke="#cfeaff" stroke-width="1.6" stroke-linecap="round"/>',
    r:'<path d="M4 11l2-7 3 4 3-6 3 6 3-4 2 7z" fill="#b98a48" stroke="#2b2130" stroke-width="1.3" stroke-linejoin="round"/><path d="M6 12h12v3c0 4-3 7-6 7s-6-3-6-7z" fill="#e6dfc9" stroke="#2b2130" stroke-width="1.3"/><circle cx="9.5" cy="16" r="1.6" fill="#7fd0ff"/><circle cx="14.5" cy="16" r="1.6" fill="#7fd0ff"/>'},
  rider:{q:'<path d="M8 3c-1 4 0 7 3 9l1 4M12 3c0 3 1 6 2 8M16 4c1 3 1 6 0 9" stroke="#e8c483" stroke-width="2.2" stroke-linecap="round" fill="none"/><path d="M11 15l-3 6M13 15l1 7M15 14l4 5" stroke="#2b2130" stroke-width="2" stroke-linecap="round"/>',
    e:'<path d="M14 1L5 13h6l-3 10 11-14h-6l3-8z" fill="#cfe8ff" stroke="#2b2130" stroke-width="1.4" stroke-linejoin="round"/><path d="M2 20l4-4M20 4l2-2" stroke="#8fc4ff" stroke-width="1.6" stroke-linecap="round"/>',
    r:'<path d="M3 14c3-7 8-10 15-10-2 2-3 4-3 6 2-1 4-1 6 0-3 1-5 3-6 5 1 0 3 1 4 2-5 1-11 1-16-3z" fill="#f4efe4" stroke="#2b2130" stroke-width="1.3" stroke-linejoin="round"/><path d="M6 13l9-6M8 15l10-5" stroke="#c9a24a" stroke-width="1.1"/>'}};
const HK_SVG=s=>`<svg viewBox="0 0 24 24">${s}</svg>`;
(function hkCss(){const st=document.createElement('style');st.textContent=`
#heroQ,#heroR{position:absolute;border-radius:50%;display:grid;place-items:center;border:3px solid var(--brass2);box-shadow:0 3px 0 rgba(0,0,0,.4),inset 0 0 0 3px rgba(0,0,0,.25);z-index:2;padding:0;zoom:var(--z);margin-left:calc(var(--sl,0px) / var(--z,1));margin-bottom:calc(var(--sb,0px) / var(--z,1))}
#heroQ{left:8px;bottom:127px;width:50px;height:50px;background:radial-gradient(circle at 38% 30%,#6fa8ff,#1d2f72 74%)}
#heroR{left:98px;bottom:72px;width:52px;height:52px;background:radial-gradient(circle at 38% 30%,#d65a4a,#5e1418 74%);border-color:#ffd24d}
#heroQ svg,#heroR svg{width:62%;height:62%;grid-area:1/1;position:relative}
#heroQ .cd,#heroR .cd{grid-area:1/1;position:absolute;inset:0;border-radius:50%;background:conic-gradient(transparent var(--p,0%),rgba(12,14,32,.8) 0)}
#heroQ .secs,#heroR .secs{grid-area:1/1;position:relative;font-weight:800;font-size:19px;color:#fff;text-shadow:0 2px 0 #000}
#heroQ.ready{border-color:#fff}
#heroR.armed{border-color:#fff;box-shadow:0 0 0 5px rgba(255,210,77,.75),0 3px 0 rgba(0,0,0,.4)}
#heroR.poor .pr{color:#ff8a7a;border-color:#ff8a7a}
#heroR .pr{position:absolute;left:50%;bottom:-15px;transform:translateX(-50%);display:flex;align-items:center;gap:3px;background:#1a1d3a;border:2px solid #ffd24d;border-radius:10px;padding:0 6px 0 3px;color:#ffe08a;font:800 13px/16px "Alegreya Sans",sans-serif;white-space:nowrap;box-shadow:0 2px 0 rgba(0,0,0,.45)}
#heroR .pr i{display:inline-block;width:11px;height:11px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff2a8,#e0a52a 70%);border:1.5px solid #6b4a10}
body.hk9 #heroSkill{left:60px;bottom:111px;width:58px;height:58px;background:radial-gradient(circle at 38% 30%,#ffe38a,#a8701a 74%);border-color:var(--brass2)}
body.hk9 #heroSkill svg{width:62%;height:62%}
body.hk9 #heroSkill:not(.ready) svg{opacity:.35}
body.hk9 #hud .spells,body.hk9 #hud .items{transform:translateX(52px)}
.hkk{position:absolute;right:-5px;top:-6px;width:17px;height:17px;border-radius:4px;background:#11142b;border:1.5px solid #c9a24a;color:#f7edd3;font:800 11px/14px "Alegreya Sans",sans-serif;text-align:center;display:none}
body.hkpc .hkk{display:block}
#hkConf{position:absolute;left:156px;bottom:128px;z-index:5;background:#1a1d3a;border:2px solid #ffd24d;border-radius:9px;padding:3px 9px;color:#fff3c8;font:800 14px/18px "Alegreya Sans",sans-serif;white-space:nowrap;box-shadow:0 3px 0 rgba(0,0,0,.45);zoom:var(--z);pointer-events:none}
#heroBtn .rn{position:absolute;left:0;right:0;bottom:8px;height:4px;background:rgba(10,12,30,.7)}
#heroBtn .rn b{display:block;height:100%;width:0;background:linear-gradient(90deg,#c9902a,#ffe08a)}
#heroBtn .rk{position:absolute;left:0;right:0;top:1px;text-align:center;font:800 12px/13px "Grenze Gotisch",serif;color:#ffe08a;text-shadow:0 1px 0 #000,0 0 4px #000;letter-spacing:1px;pointer-events:none}
body.dead #heroQ{background:radial-gradient(circle at 38% 30%,#3a4a8a,#0e1230 74%)}
body.dead #heroR{background:radial-gradient(circle at 38% 30%,#7a1a20,#22090d 74%)}
body.dead.hk9 #heroSkill{background:radial-gradient(circle at 38% 30%,#8a7a4a,#2a2010 74%)}
`;document.head.appendChild(st)})();
/* the buttons */
const HKB=(()=>{const hud=document.getElementById('hud'),hs=document.getElementById('heroSkill'),mk=(id,label)=>{const b=document.createElement('button');b.id=id;b.setAttribute('aria-label',label);b.hidden=true;hs.after(b);return b};
  const q=mk('heroQ','Quick skill'),r=mk('heroR','Paid skill'),conf=document.createElement('div');conf.id='hkConf';conf.hidden=true;hud.appendChild(conf);
  const hb=document.getElementById('heroBtn'),rn=document.createElement('i');rn.className='rn';rn.innerHTML='<b></b>';hb.appendChild(rn);const rk=document.createElement('span');rk.className='rk';hb.appendChild(rk);
  if(!(window.matchMedia&&matchMedia('(pointer:coarse)').matches))document.body.classList.add('hkpc');
  return{q,r,hs,conf,rn:rn.firstChild,rk,kind:null,cache:{},arm:0}})();
function hkButtons(){const h=G.hero,B=HKB,on=!!h&&G.mode==='play';document.body.classList.toggle('hk9',on);B.q.hidden=B.r.hidden=!on;if(!on){B.conf.hidden=true;B.kind=null;return}
  const kind=h.kind+(DEAD?'d':'');if(B.kind!==kind){B.kind=kind;const I=HK_ICON[h.kind]||HK_ICON.warden;B.q.innerHTML=HK_SVG(I.q)+'<i class="cd"></i><span class="secs"></span><span class="hkk" translate="no">Q</span>';
    B.r.innerHTML=HK_SVG(I.r)+'<i class="cd"></i><span class="secs"></span><span class="hkk" translate="no">R</span><span class="pr"><i></i><b></b></span>';B.hs.querySelector('svg').outerHTML=HK_SVG(I.e);
    if(!B.hs.querySelector('.hkk')){const k=document.createElement('span');k.className='hkk';k.setAttribute('translate','no');k.textContent='E';B.hs.appendChild(k)}
    const D=h.def;B.q.title=D.q.name+': '+D.q.text;B.r.title=D.r.name+': '+D.r.text;B.q.setAttribute('aria-label',D.q.name);B.r.setAttribute('aria-label',D.r.name);B.cache={}}
  const C=B.cache,qs=h.dead?-1:Math.ceil(h.qCd),qp=h.dead?0:Math.round(100*(1-h.qCd/(h.def.q.cd||1)));if(C.q!==qs+'/'+qp){C.q=qs+'/'+qp;B.q.classList.toggle('ready',qs===0);B.q.querySelector('.cd').style.setProperty('--p',(qs>0?qp:100)+'%');B.q.querySelector('.secs').textContent=qs>0?qs:''}
  const cost=hkFree()?0:hkCost(h),poor=G.gold<cost,rs=h.dead?-1:Math.ceil(h.rCd),rp=Math.round(100*(1-h.rCd/HK_REST));if(C.r!==rs+'/'+rp+'/'+cost+'/'+poor){C.r=rs+'/'+rp+'/'+cost+'/'+poor;
    B.r.classList.toggle('poor',poor);B.r.querySelector('.cd').style.setProperty('--p',(rs>0?rp:100)+'%');B.r.querySelector('.secs').textContent=rs>0?rs:'';B.r.querySelector('.pr b').textContent=cost?cost:'0'}
  const armed=B.arm&&performance.now()-B.arm<3000&&!h.dead&&!G.paused;if(!armed&&B.arm)B.arm=0;B.r.classList.toggle('armed',!!armed);B.conf.hidden=!armed;if(armed){const t='Tap again: '+cost+' gold';if(B.conf.dataset.t!==t){B.conf.dataset.t=t;B.conf.textContent=t}}
  const need=G.hb&&G.hb.need,rk=hkRank(h),f=rk>=3?1:need?clamp(((h.renown||0)-need[rk-1])/Math.max(1,need[rk]-need[rk-1]),0,1):0;if(C.rn!==rk+'/'+Math.round(f*40)){C.rn=rk+'/'+Math.round(f*40);B.rn.style.width=f*100+'%';B.rk.textContent=['I','II','III'][rk-1]}}
HKB.q.onclick=ev=>{ev.preventDefault()};
HKB.r.onclick=()=>{SFX.unlock();hkPaidTap()};
function hkPaidTap(){const h=G.hero;if(!h||h.dead||G.paused||G.mode!=='play'){SFX.deny();return}if(h.rCd>0){SFX.deny();return}
  const cost=hkFree()?0:hkCost(h);if(G.gold<cost){SFX.deny();text('Not enough gold',h.x,h.y-h.def.top[0]*1.12-30,'#ff9b8c',17);return}
  if(HKB.arm&&performance.now()-HKB.arm<3000){HKB.arm=0;if(!heroPaid())SFX.deny();return}HKB.arm=performance.now();SFX.click()}
/* the quick skill: a tap aims it by itself; dragged out of its button and let go on the field, it goes there */
{const qb=HKB.q;let QD=null;
  qb.addEventListener('pointerdown',ev=>{SFX.unlock();if(G.mode!=='play'||G.paused)return;QD={id:ev.pointerId,x:ev.clientX,y:ev.clientY,aim:false};try{qb.setPointerCapture(ev.pointerId)}catch(e){}ev.preventDefault()});
  qb.addEventListener('pointermove',ev=>{if(!QD||ev.pointerId!==QD.id)return;if(!QD.aim&&Math.hypot(ev.clientX-QD.x,ev.clientY-QD.y)>14)QD.aim=true;if(QD.aim){const s=stagePoint(ev),p=camW(s.x,s.y);G.hkAim={x:p.x,y:p.y}}});
  const up=ev=>{if(!QD||ev.pointerId!==QD.id)return;const d=QD;QD=null;const A=G.hkAim;G.hkAim=null;if(ev.type==='pointercancel')return;if(d.aim&&A)heroQuick(A.x,A.y);else heroQuick()};
  qb.addEventListener('pointerup',up);qb.addEventListener('pointercancel',up)}

/* ---------- on the field: a tap sends the chosen hero (and lets her go), a tapped enemy is hers to fight, a finger held on her leads her ---------- */
{const t0=tap;tap=function(p,ev){if(G.cast||G.mode!=='play')return t0(p,ev);const h=G.hero,rc=!!ev&&ev.button===2;
  if(h&&!h.dead&&(G.heroSel||rc)){
    if(!rc&&heroAt(p.x,p.y)){G.heroSel=false;SFX.click();return}
    const en=enemyAt(p.x,p.y);if(en&&hkAlive(en)){if(!heroFocus(en))SFX.deny();else G.heroSel=false;return}
    if(!rc){const t=towerAt(p.x,p.y);if((t&&t.buildT>=1)||plotAt(p.x,p.y)||engineAt(p.x,p.y)||spotAt(p.x,p.y)){G.heroSel=false;return t0(p,ev)}}
    /* once she is sent somewhere she can go (or at an enemy), she is let go */
    const ok=heroMove(p.x,p.y);if(h.def.fly||ok||(ok===undefined&&roadPoint(p.x,p.y,90)))G.heroSel=false;return}   /* refused (off the road, or nowhere she can get to): she stays chosen; online the order is queued (undefined) */
  return t0(p,ev)}}
const HKL={lead:null,keys:new Set(),kt:0,over:false};
cv.addEventListener('pointerenter',()=>{HKL.over=true});cv.addEventListener('pointerleave',()=>{HKL.over=false});
cv.addEventListener('pointerdown',ev=>{if(G.mode!=='play'||G.paused||G.over||G.cast||ev.button===2||HKL.lead)return;const h=G.hero;if(!h||h.dead)return;const s=stagePoint(ev),p=camW(s.x,s.y);if(!heroAt(p.x,p.y))return;
  HKL.lead={id:ev.pointerId,sx:s.x,sy:s.y,moved:false,last:0};try{cv.setPointerCapture(ev.pointerId)}catch(e){}ev.stopImmediatePropagation()},true);
cv.addEventListener('pointermove',ev=>{const L=HKL.lead;if(!L||ev.pointerId!==L.id)return;ev.stopImmediatePropagation();const s=stagePoint(ev),p=camW(s.x,s.y);G.ptr=p;
  if(!L.moved&&Math.hypot(s.x-L.sx,s.y-L.sy)>9*UIZ){L.moved=true;if(UI.closeMenu)UI.closeMenu();G.heroSel=true}
  if(L.moved){const n=performance.now();if(n-L.last>110){L.last=n;heroLead(p.x,p.y)}}},true);
{const up=ev=>{const L=HKL.lead;if(!L||ev.pointerId!==L.id)return;ev.stopImmediatePropagation();HKL.lead=null;if(ev.type==='pointercancel')return;
    if(!L.moved){SFX.click();if(UI.closeMenu)UI.closeMenu();G.heroSel=!G.heroSel;return}const s=stagePoint(ev),p=camW(s.x,s.y);heroLead(p.x,p.y);G.heroSel=false};
  cv.addEventListener('pointerup',up,true);cv.addEventListener('pointercancel',up,true)}
/* keys: Q quick (where the pointer is, when it is on the field), E big, R paid (twice), W A S D or the arrows walk her */
const HK_DIR={w:[0,-1],a:[-1,0],s:[0,1],d:[1,0],arrowup:[0,-1],arrowleft:[-1,0],arrowdown:[0,1],arrowright:[1,0]};
document.addEventListener('keydown',ev=>{if(G.mode!=='play'||ev.ctrlKey||ev.metaKey||ev.altKey)return;const tg=ev.target;if(tg&&(tg.tagName==='INPUT'||tg.tagName==='TEXTAREA'))return;const k=ev.key.toLowerCase();
  if(HK_DIR[k]){ev.preventDefault();if(!G.paused)HKL.keys.add(k);return}if(G.paused||ev.repeat)return;
  if(k==='q'){const p=G.ptr;if(HKL.over&&p&&G.hero&&d2(p.x,p.y,G.hero.x,G.hero.y)<300*300)heroQuick(p.x,p.y);else heroQuick()}
  else if(k==='e'){if(!heroSkill())SFX.deny()}
  else if(k==='r')hkPaidTap()});
document.addEventListener('keyup',ev=>{HKL.keys.delete(ev.key.toLowerCase())});
addEventListener('blur',()=>HKL.keys.clear());
/* where the keys send her: a walker picks the road point ahead of her that lies most nearly the way the keys point */
function hkKeys(){const h=G.hero;if(!h||h.dead||G.paused||G.over||!HKL.keys.size){return false}let dx=0,dy=0;for(const k of HKL.keys){const d=HK_DIR[k];dx+=d[0];dy+=d[1]}const l=Math.hypot(dx,dy);if(!l)return false;dx/=l;dy/=l;
  const n=performance.now();if(n-HKL.kt<120)return true;HKL.kt=n;
  if(h.def.fly){heroLead(h.x+dx*70,h.y+dy*70);return true}
  let best=null,bs=.35;for(const p of G.L.P){const a=p.pts;for(let i=0;i<a.length;i+=2){const q=a[i],vx=q[0]-h.x,vy=q[1]-h.y,d=Math.hypot(vx,vy);if(d<24||d>80)continue;const sc=(vx*dx+vy*dy)/d;if(sc>bs){bs=sc;best=q}}}
  if(best)heroLead(best[0],best[1]);return true}
/* the view keeps her in sight while she is led */
function hkFollow(dt){const h=G.hero;if(!h||h.dead||!camPans())return;const s=camS(h.x,h.y-30),mx=VW*.2,my=H*.22;let ax=0,ay=0;if(s.x<mx)ax=s.x-mx;else if(s.x>VW-mx)ax=s.x-(VW-mx);if(s.y<my)ay=s.y-my;else if(s.y>H-my)ay=s.y-(H-my);
  if(!ax&&!ay)return;const k=Math.min(1,dt*5);CAM.gx=CAM.gy=null;CAM.x+=ax/CAM.z*k;CAM.y+=ay/CAM.z*k;camClamp()}

/* ---------- each frame, the start of a battle, the first time ---------- */
setTimeout(()=>{const t0=UI.tick;let last=performance.now();UI.tick=function(){const r=t0.apply(this,arguments);const n=performance.now(),dt=Math.min(.1,(n-last)/1000);last=n;
    try{hkButtons();const keys=hkKeys();if(keys||(HKL.lead&&HKL.lead.moved))hkFollow(dt)}catch(e){if(!hkButtons.err){hkButtons.err=1;console.error(e)}}return r};
  const p0=UI.play;UI.play=function(){const r=p0.apply(this,arguments);HKB.kind=null;HKB.arm=0;try{hkButtons();if(G.hero&&!G.sandbox&&!G.demo)hkTip()}catch(e){console.error(e)}return r}},0);
function hkTip(){let seen=null;try{seen=localStorage.getItem('holdfast.hk9tip')}catch(e){}if(seen)return;try{localStorage.setItem('holdfast.hk9tip','1')}catch(e){}
  UI.toast(heroPortrait(G.hero.kind,56),'Your hero','Hold your hero and drag to lead. Tap an enemy to send your hero at it. Blue button: quick skill. Red button: paid skill, it costs gold.','New')}

/* ---------- the sandbox's hero controls (called from 05-ui.js) ---------- */
function heroSandbox(add,ref){const h=G.hero;if(!h)return;
  add('Hero: rank up',()=>{SFX.upgrade();if(h.rank<3){h.renown=G.hb.need[h.rank];hkRankUp(h)}ref()});
  add('Hero: rank I',()=>{SFX.click();hkSetRank(h,1);h.renown=0;ref()});
  add('Hero: skills ready',()=>{SFX.click();h.qCd=h.skillCd=h.rCd=0;ref()});
  add(G.hb.free?'Paid skill: free':'Paid skill: costs gold',()=>{SFX.click();G.hb.free=!G.hb.free;ref()});
  if(h.kind==='keeper')add('Raise a risen',()=>{SFX.click();const r=hkFront(h,30);if(r){const ks=['gnaw','brute','shield'],k=ks[G.troops.filter(u=>u.kind==='risen').length%3];hkSummon('risen',r.x,r.y,{etype:k,hp:300,block:k==='brute'?2:1,dmg:14*G.L.hpMul,rate:1,life:12,top:EDEF(k).h||30,face:hkFaceIn(r.tx),big:k==='brute'})}ref()})}

/* ---------- the Almanac (called from 05-ui.js) ---------- */
const hkBox=k=>k==='witch'?84:k==='rider'?118:k==='keeper'?80:72;
/* the big picture goes round its poses: standing, walking, the blow, the quick skill, the big skill, rank III */
function hkBookPose(k,t){const q=t%8.4;if(q<4.2)return{rank:1};const u=q-4.2;if(u<1.4)return{rank:1,q:k==='rider'?0:Math.min(1,u/.35),carry:k==='rider'&&u>.3};if(u<2.8)return{rank:1,sk:Math.min(1,(u-1.4)/.7)};return{rank:3}}
const hkEl=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e};
function heroBookMore(R,sel,D){if(!D.q||!D.r)return;const beats=R.querySelectorAll('.beat'),big=beats[0];
  const q=hkEl('div','beat',`<b>Quick skill: ${D.q.name}.</b> ${D.q.text} Ready again after ${D.q.cd} seconds.`);q.style.borderLeftColor='#6fa8ff';if(big)R.insertBefore(q,big);else R.appendChild(q);
  const p=hkEl('div','beat',`<b>Paid skill: ${D.r.name}.</b> ${D.r.text} Costs ${D.r.cost} gold, a quarter more each time in the same battle.`);p.style.borderLeftColor='#d65a4a';if(big&&big.nextSibling)R.insertBefore(p,big.nextSibling);else R.appendChild(p);
  const rk=hkEl('div','beat',`<b>Ranks.</b> Renown comes from enemies falling near ${D.him?'him':'her'}, from time in the fight and from skills. Rank II and Rank III each add 15% health and damage and make the skills stronger.`);rk.style.borderLeftColor='#ffe08a';if(p.nextSibling)R.insertBefore(rk,p.nextSibling);else R.appendChild(rk)}
