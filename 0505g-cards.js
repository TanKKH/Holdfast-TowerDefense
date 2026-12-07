/* ================= new-enemy badges and new-tower cards =================
   new enemy: the first time a kind appears in this world, a badge with its face and a "!" waits at the left until tapped; tapping pauses and
     opens its card. An untapped badge returns the next battle that kind is met (Save.data.seen 'fn:'); a read card never does ('fc:'). Kinds
     already in seen stay quiet unless seen.cardsAgain. foeNew() is called from the three spawns (04-game.js, 0484-horde.js, 0490a-sidefoes.js).
   new towers: at the start of a stage, one card at a time for each newly open final pair and twin ('tc:f:', 'tc:t:'). What is already open the
     first time this runs counts as seen (seen.tc0). Unlock everything clears the marks and sets seen.cardsAgain (05-ui.js, bT9).
   in a camp the battle is not paused (both players share one clock). The marks live in Save.data.seen, which Save.load keeps whole.
   also here: the Moonlance on the Almanac's reach strip (stripLance, stripLanceDraw; called from reachMap in 05-ui.js) */
const NCARD={q:[],open:null,held:false};
const ncSeen=()=>Save.data&&Save.data.seen;
const ncCamp=()=>typeof CAMP!=='undefined'&&CAMP.on;
function ncReset(){const s=ncSeen();if(!s)return;for(const k in s)if(/^(fc|fn|tc):/.test(k))delete s[k];s.cardsAgain=1;Save.store()}

/* ---------- a new enemy: the badge ---------- */
function foeNew(type){const s=ncSeen();if(!s)return;const sk=(G.dead?'z':'')+type;if(s['fc:'+sk]||(s[sk]&&!s['fn:'+sk]&&!s.cardsAgain))return;
  if(!s['fn:'+sk]){s['fn:'+sk]=1;Save.store()}ncBadge(type,sk)}
function ncBox(){let b=document.getElementById('ncBadges');if(!b){b=document.createElement('div');b.id='ncBadges';document.getElementById('hud').appendChild(b)}return b}
function ncBadge(type,sk){const box=ncBox();if(box.querySelector(`[data-sk="${sk}"]`))return;const b=document.createElement('button');b.className='ncb';b.dataset.sk=sk;
  b.setAttribute('aria-label','New enemy: '+EDEF(type).name);b.appendChild(enemyPortrait(type,56));b.appendChild(document.createElement('i')).textContent='!';
  b.onclick=ev=>{ev.stopPropagation();SFX.click();b.remove();const s=ncSeen();if(s){s['fc:'+sk]=1;delete s['fn:'+sk];Save.store()}ncShow({foe:type})};box.appendChild(b)}

/* ---------- the towers newly open: final pairs on the kit's towers, and twins ---------- */
function ncTowerCards(){const s=ncSeen();if(!s)return[];const out=[],keys=Object.keys(FORM_ROAD).filter(k=>TOWERS[k]&&k!=='hook');
  const forms=k=>TOWERS[k].alt&&twinOpen(k)&&formOpen(k,'b'),twin=k=>isTwin(k)&&twinOpen(k);
  if(!s.tc0){s.tc0=1;if(!s.cardsAgain)for(const k of keys){if(forms(k))s['tc:f:'+k]=1;if(twin(k))s['tc:t:'+k]=1}Save.store()}
  for(const k of keys)if(twin(k)&&!s['tc:t:'+k])out.push({twin:k});
  for(const k of ORDER)if(keys.includes(k)&&forms(k)&&!s['tc:f:'+k])out.push({forms:k});
  return out}

/* ---------- the card: one at a time, the battle paused while it is open ---------- */
function ncShow(it){NCARD.q.push(it);if(!NCARD.open)ncNext()}
function ncWrap(){let w=document.getElementById('ncCard');if(!w){w=document.createElement('div');w.id='ncCard';w.hidden=true;document.getElementById('hud').appendChild(w);
    w.addEventListener('pointerdown',ev=>ev.stopPropagation())}return w}
function ncNext(){const w=ncWrap(),it=NCARD.q.shift();
  if(!it){NCARD.open=null;w.hidden=true;w.innerHTML='';if(NCARD.held){NCARD.held=false;if(G.mode==='play'&&G.paused&&document.getElementById('sPause').hidden)G.paused=false}return}
  NCARD.open=it;if(!ncCamp()&&G.mode==='play'&&!G.paused){G.paused=true;NCARD.held=true}
  {const s=ncSeen();if(s&&(it.forms||it.twin)){s[it.forms?'tc:f:'+it.forms:'tc:t:'+it.twin]=1;Save.store()}}
  const p=document.createElement('div');p.className='ncp';const add=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;p.appendChild(e);return e};
  if(it.foe){const k=it.foe,D=EDEF(k),S=150,z=Math.min(Math.min(S/36,(S*.78)/(D.h/1.2+(D.boss?16:k==='sapper'?16:6)))*(D.sc||1),S*.9/(D.r/1.2/(D.sc||1)*3.8));
    add('small','k',LT('New enemy'));
    const pic=UI.live(S,(c,t)=>{const q=t%3.6,a=!D.fly&&!D.sap&&D.dmg&&q>2.7?(q-2.7)/.9:0;c.translate(S*.46,S*(D.fly?.52:.9)+(D.fly?Math.sin(t*3)*4:0));c.scale(z,z);EART(k)(c,a?0:t*5,a,t,Object.assign({tint:'#6f9d4e'},hordePose(k,t)))});
    pic.className='big';p.appendChild(pic);add('h3','',D.name);add('p','',D.trait);
    const st=[];if(typeof weakChip==='function'&&weakChip(D))st.push(weakChip(D,1));st.push('<li>'+LT(`pays <b>${Math.round(D.gold*((G.mod&&G.mod.bounty)||1))}</b> gold`)+'</li>');
    st.push(D.lives>50?'<li>the road is lost if he gets through</li>':`<li>costs <b>${D.lives}</b> ${D.lives>1?'lives':'life'} if it gets through</li>`);if(D.fly)st.push('<li>flies, cannot be held</li>');
    add('ul','chips',st.map(LT).join(''));const bt=DEAD&&DBEAT[k]||(BEAT[k]?DWT(BEAT[k]):'');if(bt)add('div','beat',`<b>How to beat it.</b> ${bt}`)}
  else if(it.forms){const k=it.forms,D=TOWERS[k];add('small','k',LT('Final forms'));add('h3','',NM(D,0));const row=add('div','ncf');
    for(const br of['a','b']){const c=document.createElement('div');c.className='ncc';c.appendChild(towerIcon(k,3,110,br));
      c.appendChild(document.createElement('b')).textContent=br==='b'?ALTN(D):NM(D,2);c.appendChild(document.createElement('p')).textContent=DWT(br==='b'?D.alt.up:D.up[2]);row.appendChild(c)}
    if(typeof dmgChip==='function'&&dmgChip(k))add('ul','chips',LT(dmgChip(k)));add('p','foot',`Upgrade a ${NM(D,1)} to choose one.`)}
  else if(it.twin){const k=it.twin,D=TOWERS[k];add('small','k',LT('New tower'));const ic=towerIcon(k,1,120);ic.className='big';p.appendChild(ic);add('h3','',NM(D,0));
    add('div','role',DWT(D.role));add('p','',TDESC(D));if(typeof dmgChip==='function'&&dmgChip(k))add('ul','chips',LT(dmgChip(k)));
    add('p','foot',`Equip it in the War Room, in place of the ${NM(TOWERS[twinOf(k)],0)}.`)}
  const b=add('button','btn','Got it');b.onclick=ev=>{ev.stopPropagation();SFX.click();ncNext()};
  if(NCARD.q.length)add('span','n',`1 / ${NCARD.q.length+1}`);
  w.innerHTML='';w.appendChild(p);w.hidden=false;try{b.focus({preventScroll:true})}catch(e){}}
function ncClear(){NCARD.q.length=0;NCARD.open=null;NCARD.held=false;const w=document.getElementById('ncCard');if(w){w.hidden=true;w.innerHTML=''}const b=document.getElementById('ncBadges');if(b)b.innerHTML=''}
/* Escape, Enter or Space close the card before the battle's own keys see them */
addEventListener('keydown',ev=>{if(NCARD.open&&(ev.key==='Escape'||ev.key==='Enter'||ev.key===' ')){ev.preventDefault();ev.stopImmediatePropagation();ncNext()}},true);
/* every battle, however started: the road sheet's buttons call the UI's own play(), not UI.play, so the hook is setupLevel. G.seen (one badge
   per kind) is per battle. The tower cards wait a tick, until play() has put the battle on screen */
{const s0=setupLevel;setupLevel=function(i,demo,ti,sandbox){const r=s0.apply(this,arguments);if(demo)return r;ncClear();G.seen={};
    if(!sandbox&&!(typeof HF_CHRON!=='undefined'&&HF_CHRON)){const L=G.L;setTimeout(()=>{try{if(G.mode==='play'&&G.L===L&&!G.sandbox&&!G.demo)for(const it of ncTowerCards())ncShow(it)}catch(e){console.error(e)}},0)}
    return r}}

/* ---------- the Almanac's reach strip: the Moonlance gathers light and its lance falls on the toughest walker in reach ---------- */
function stripLance(S,inR,dt,hurt){const q=S.lq||(S.lq={lance:0,lfire:0});q.lfire=Math.max(0,q.lfire-dt*1.8);q.lance=Math.min(1,q.lance+dt/LANCE.every);if(q.lance<1)return;
  let tg=null;for(const e of inR)if(!e.dead&&(!tg||e.hp>tg.hp))tg=e;if(!tg)return;q.lance=0;q.lfire=1;S.fire=1;hurt(tg,LANCE.dmg,'#cfe4ff');S.fx.push({k:'lance',x:tg.x,t:0,life:.6})}
function stripLanceDraw(c,S,Y0,t){if(typeof LANCE_ART==='undefined')return;for(const f of S.fx)if(f.k==='lance'){c.save();c.translate(f.x,Y0);c.scale(.45,.45);LANCE_ART.strike(c,0,0,f.t/f.life,t,DEAD);c.restore()}}

(()=>{const st=document.createElement('style');st.textContent=`
#ncBadges{position:absolute;left:16px;top:96px;display:flex;flex-direction:column;gap:12px;zoom:var(--z);margin-left:var(--sl,0px)}
.ncb{position:relative;width:64px;height:64px;padding:0;border-radius:50%;border:3px solid var(--brass);background:radial-gradient(#59336a,#2a1838);box-shadow:0 4px 0 rgba(0,0,0,.4);cursor:pointer;pointer-events:auto;animation:ncIn .45s cubic-bezier(.2,1.4,.4,1) both}
.ncb canvas{display:block;width:58px;height:58px;border-radius:50%}
.ncb i{position:absolute;right:-7px;top:-7px;width:24px;height:24px;border-radius:50%;background:var(--wax);border:2px solid #fff6d6;color:#fff;font:900 17px/21px var(--ui);font-style:normal;text-align:center}
.ncb::after{content:'';position:absolute;inset:-8px;border-radius:50%;border:2px solid rgba(255,224,138,.85);animation:ncRing 1.6s ease-out infinite;pointer-events:none}
@keyframes ncIn{from{transform:translateX(-100px)}}
@keyframes ncRing{from{transform:scale(.86);opacity:1}to{transform:scale(1.3);opacity:0}}
#ncCard{position:absolute;inset:0;display:grid;place-items:center;background:rgba(8,10,24,.55);pointer-events:auto;z-index:6}
#ncCard[hidden]{display:none}
.ncp{zoom:var(--z);position:relative;width:540px;padding:18px 26px 22px;border-radius:16px;text-align:center;color:var(--ivory);background:linear-gradient(#2c3466f7,#161a33f7);border:3px solid var(--brass);box-shadow:0 8px 0 rgba(0,0,0,.4);animation:popin .2s both}
.ncp .k{display:block;font-size:14px;font-weight:800;letter-spacing:2px;text-transform:uppercase;color:#ff9b8c}
.ncp h3{margin:4px 0 6px;font:800 34px/1 var(--display);color:#ffe08a}
.ncp .big{display:block;width:150px;height:150px;margin:6px auto 2px;border-radius:50%;background:radial-gradient(#59336a,#2a1838);border:3px solid var(--brass)}
.ncp p{margin:0 0 10px;font-size:16.5px;line-height:1.3;text-wrap:balance}
.ncp .role{font-weight:800;color:var(--mist);margin-bottom:6px}
.ncp .chips{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin:0 0 10px;padding:0;list-style:none}
.ncp .chips li{padding:2px 10px 3px;border-radius:9px;background:#0f1227;font-size:15px;font-weight:700;color:var(--mist)}.ncp .chips b{color:#fff}
.ncp .beat{margin:0 0 14px;padding:8px 12px;border-left:4px solid var(--brass);border-radius:6px;background:rgba(15,18,39,.7);text-align:left;font-size:15.5px;line-height:1.3}
.ncp .ncf{display:flex;gap:12px;margin:6px 0 10px}
.ncp .ncc{flex:1;padding:8px 10px 4px;border-radius:12px;background:rgba(15,18,39,.7)}
.ncp .ncc canvas{display:block;width:110px;height:110px;margin:0 auto}
.ncp .ncc b{display:block;margin:2px 0 4px;font:800 22px/1.05 var(--display);color:#ffe08a}
.ncp .ncc p{font-size:14.5px;margin-bottom:6px}
.ncp .foot{font-weight:700;color:var(--mist)}
.ncp .n{position:absolute;right:14px;bottom:10px;font-size:13px;font-weight:800;color:var(--mist)}
body.dead .ncp{background:linear-gradient(#34101af7,#140609f7)}body.dead .ncp h3,body.dead .ncp .ncc b{color:#ff5a4a}
body.dead .ncb,body.dead .ncp .big{background:radial-gradient(#5a1a20,#16070a)}
@media (prefers-reduced-motion:reduce){.ncb,.ncb::after{animation:none}}`;document.head.appendChild(st)})();

Lang.add(String.raw`
Final forms
最终形态

New tower
新塔

Got it
知道了

New enemy: {}
新敌人：{}

Upgrade a {} to choose one.
升级{}时二选一。

Equip it on the road sheet, in place of the {}.
在关卡出发页上装备它，替换{}。

The new-enemy and new-tower cards show again.
新敌人卡和新塔卡会再显示一次。
`);
