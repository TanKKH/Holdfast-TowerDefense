/* ================= the hero's skills by themselves =================
   A switch, Auto (key T), over the hero's buttons and on the War Room's hero card. While on, Q and E fire as soon as each is ready and an enemy is
   near; R costs gold and stays the player's. Remembered in Save.data.hauto; each battle's hero starts with it (h.auto).
   Runs inside the battle's beats on the hero's own turn (after updHero) from plain data (h.auto, h.autoT), so a camp, a replay and the muster roll
   agree; switching it in battle is an order (hauto). Each skill has its own test of when it is worth it; a try with nothing to aim at is silent. */
if(typeof PL_KEYS!=='undefined'&&!PL_KEYS.includes('hauto'))PL_KEYS.push('hauto');
const HA_GAP=.35;
const haNear=(h,R,ok)=>{let n=0;for(const e of G.enemies)if(hkAlive(e)&&(!ok||ok(e))&&d2(e.x,e.y,h.x,h.y)<=R*R)n++;return n};
const haQuiet=fn=>{const d=SFX.deny;SFX.deny=()=>{};try{return !!fn()}finally{SFX.deny=d}};
const haBig=e=>!!(e.def.boss||e.def.hp>=300);
/* the big skill: is it worth it now? */
function haE(h){const k=h.kind;
  if(k==='warden')return haNear(h,105,e=>!e.def.fly)>=2||haNear(h,105,e=>!e.def.fly&&haBig(e))>0;
  if(k==='mason')return G.dead?haNear(h,200)>0:G.towers.some(t=>!t.dead&&t.buildT>=1&&t.type!=='gate'&&d2(t.x,t.y,h.x,h.y)<160*160&&(t.hp<t.maxHp*.7||t.burnT>0));
  if(k==='hunter')return haNear(h,300)>=3||haNear(h,300,haBig)>0;
  return true}
/* the quick skill: Maeve steps away only when something on foot is on top of her; the others aim it themselves (HK_Q) */
function haQ(h){if(h.kind==='witch')return haNear(h,70,e=>!e.def.fly)>0;return true}
function haTick(h,dt){h.autoT=(h.autoT||0)-dt;if(h.autoT>0)return;h.autoT=HA_GAP;
  if(h.dead||h.stunT>0||h.carry||h.zip||h.dash||h.dive||G.over||G.paused||G.omenOn)return;
  const D=h.def,R=Math.max(D.range||0,110)+40;if(!haNear(h,R))return;   /* facing an enemy */
  if(h.skillCd<=0&&haE(h)&&haQuiet(()=>heroSkill()))return;
  if(D.q&&h.qCd<=0&&haQ(h))haQuiet(()=>heroQuick(null,null))}
{const u0=updHero;updHero=function(h,dt){const r=u0.apply(this,arguments);if(h&&h.auto&&!h.summon){if(typeof plAs==='function')plAs(h.owner,()=>haTick(h,dt));else haTick(h,dt)}return r}}
/* each battle's hero starts with the switch of whoever owns it (the seat's own save in a camp) */
{const m0=makeHero;makeHero=function(){const h=m0.apply(this,arguments);if(h){const s=typeof plSave==='function'?plSave():Save.data;h.auto=!!(s&&s.hauto);h.autoT=0}return h}}
/* turning it on or off in battle: an order, so every phone in a camp agrees */
function heroAuto(on){const h=G.hero;if(!h)return false;h.auto=!!on;h.autoT=0;text(on?'Auto skills on':'Auto skills off',h.x,h.y-h.def.top[0]*1.12-30,on?'#ffe08a':'#cfd4f0',17);return true}
ORDERS.hauto=o=>!!heroAuto(!!o.on);
simWrap('heroAuto',on=>({k:'hauto',on:on?1:0}));
function haSet(on){Save.data.hauto=!!on;Save.store();if(G.mode==='play'&&G.hero)heroAuto(!!on);haSync()}

/* ---------- the switch over the hero's buttons ---------- */
const HA_SVG='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 8a8 8 0 00-14-1M5 16a8 8 0 0014 1" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M5 2v5h5M19 22v-5h-5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const HAB=(()=>{const b=document.createElement('button');b.id='heroAuto';b.hidden=true;b.innerHTML=HA_SVG+'<b>Auto</b><span class="hkk" translate="no">T</span>';b.title='Auto skills: Q and E go off by themselves when ready and an enemy is near';b.setAttribute('aria-label','Auto skills');
  const hs=document.getElementById('heroSkill');if(hs)hs.after(b);b.onclick=()=>{SFX.unlock();SFX.click();const h=G.hero;if(!h||G.mode!=='play')return;haSet(!h.auto)};
  const st=document.createElement('style');st.textContent=`
#heroAuto{position:absolute;left:10px;bottom:184px;z-index:2;display:flex;align-items:center;gap:4px;height:26px;padding:0 9px 0 6px;border-radius:13px;border:2px solid #10132a;background:linear-gradient(#3b4380,#232a55);color:#aab0d8;font:800 13px/1 "Alegreya Sans",sans-serif;letter-spacing:.04em;text-transform:uppercase;box-shadow:0 3px 0 rgba(0,0,0,.4);cursor:pointer;zoom:var(--z);margin-left:calc(var(--sl,0px) / var(--z,1));margin-bottom:calc(var(--sb,0px) / var(--z,1))}
#heroAuto svg{width:16px;height:16px}
#heroAuto.on{background:linear-gradient(#ffe7a0,#c99a3a);border-color:#6d4b0c;color:#2a1c05;box-shadow:0 0 0 3px rgba(255,224,138,.35),0 3px 0 #6d4b0c}
#heroAuto.on svg{animation:haSpin 2.4s linear infinite}
@keyframes haSpin{to{transform:rotate(360deg)}}
#heroAuto .hkk{top:-8px;right:-8px}
body.dead #heroAuto.on{background:linear-gradient(#ffb0a2,#c81e24);border-color:#4a0c0e;color:#fff}
.wauto{display:flex;align-items:center;gap:10px;margin:4px 0 8px;padding:8px 10px;border-radius:12px;background:#0f1227;border:2px solid #333a6c}
.wauto p{flex:1;margin:0;font-size:13.5px;line-height:1.25;color:var(--mist);font-weight:600}
.wauto p b{display:block;color:#ffe08a;font-size:15px}
.wauto button{flex:none;min-width:64px;height:34px;border-radius:17px;border:2px solid #10132a;background:linear-gradient(#3b4380,#232a55);color:#cfd4f0;font:800 15px/1 var(--ui);cursor:pointer;zoom:var(--zs)}
.wauto button.on{background:linear-gradient(#ffe7a0,#c99a3a);border-color:#6d4b0c;color:#2a1c05}
body.dead .wauto{background:#16070a;border-color:#4a1a20}
@media (prefers-reduced-motion:reduce){#heroAuto.on svg{animation:none}}`;document.head.appendChild(st);return b})();
function haSync(){const h=G.hero,on=!!h&&G.mode==='play'&&!(G.mod&&G.mod.hero===false);HAB.hidden=!on;if(on){const a=!!h.auto;if(HAB.classList.contains('on')!==a)HAB.classList.toggle('on',a)}}
{const b0=hkButtons;hkButtons=function(){const r=b0.apply(this,arguments);haSync();return r}}
document.addEventListener('keydown',ev=>{if(G.mode!=='play'||G.paused||ev.repeat||ev.ctrlKey||ev.metaKey||ev.altKey)return;const tg=ev.target;if(tg&&(tg.tagName==='INPUT'||tg.tagName==='TEXTAREA'))return;
  if(ev.key.toLowerCase()==='t'&&G.hero){SFX.click();haSet(!G.hero.auto)}});
/* the War Room's hero card: the same switch, for every battle after */
function haRow(R){const row=document.createElement('div');row.className='wauto';const on=!!Save.data.hauto;
  row.innerHTML='<p><b>Auto skills</b>Q and E go off by themselves when they are ready and an enemy is near. R costs gold and stays yours.</p>';
  const b=document.createElement('button');b.className=on?'on':'';b.textContent=on?'On':'Off';b.onclick=()=>{SFX.click();haSet(!Save.data.hauto);const n=!!Save.data.hauto;b.className=n?'on':'';b.textContent=n?'On':'Off'};row.appendChild(b);R.appendChild(row);return row}
