/* ================= watchers and chronicles =================
   A watcher joins a camp with the same code (a third or fourth phone, or anyone once both seats are taken, while the host keeps the camp open to
   watchers) and runs the players' battle exactly as a guest does (the roster, the host's roll and log, the beat as the cap), but sends only pings
   and phrases (grey, with its name: 0503-camp.js watcherOrder, hostSeats) and keeps nothing at the end. A chronicle is a finished battle as its seed
   and its orders (0500-beats.js), plus both banners (players, zones, me). The shelf on the map keeps the last twenty on this phone, "Save the
   chronicle" on the end screen keeps one for good, and watching one plays it beat for beat with wave jumps and a faster pace.
   Nothing here touches the dice: a chronicle's taps are swallowed (SIM.onOrder), a jump is simBeat() with the sound off, the end is caught before
   the end screen (nothing is written to the save). HF_WATCH and HF_CHRON are per phone, never on G (the roll would carry them). */
window.HF_WATCH=false;   /* this phone watches a camp */
window.HF_CHRON=null;    /* a chronicle being watched: {ch, spd, ended, won, setting} */
const CHRON_KEY='holdfast.chron';let CHRON_LAST=0;
{const css=document.createElement('style');css.textContent=`
body.watching #bNext,body.watching #heroBtn,body.watching #heroSkill,body.watching #heroQ,body.watching #heroR,body.watching #hkConf,body.watching .spells,body.watching #items,body.watching #bSpeed,body.watching #handsFast,body.watching #handsNext,body.watching #spF,body.watching #bRestart,body.watching #giftMenu{display:none!important}
body.watching #nextBox{pointer-events:none}body.watching #pGold2{cursor:default}
#watchBar{position:absolute;left:16px;bottom:16px;z-index:9;display:flex;gap:8px;align-items:center;padding:6px 8px 6px 14px;border-radius:12px;background:rgba(18,14,32,.86);border:2px solid var(--brass);color:#f7edd3;font-weight:700;font-size:16px;white-space:nowrap;zoom:var(--z);margin-left:var(--sl,0px);margin-bottom:var(--sb,0px)}
#watchBar .btn{min-width:0;height:36px;padding:0 12px;font-size:15px}#watchBar b{color:#e6c76e}#watchBar .sp{display:inline-flex;border:2px solid #333a6c;border-radius:9px;overflow:hidden}#watchBar .sp button{font:inherit;font-weight:700;font-size:14px;padding:4px 9px;background:#0f1227;color:var(--mist);border:0;min-width:0;cursor:pointer}#watchBar .sp button.on{background:var(--brass);color:#1a1424}
#chronPanel{width:620px;text-align:left;max-height:680px;overflow:auto;touch-action:pan-y}#chronPanel h2{margin:0 0 6px}#chronPanel .sub{color:var(--mist);font-size:15px;margin:0 0 12px}#chronPanel .list{display:grid;gap:8px}
#chronPanel .cr{display:grid;grid-template-columns:1fr auto;gap:2px 12px;align-items:center;border:2px solid #333a6c;border-radius:12px;padding:8px 12px;background:#12152b}#chronPanel .cr b{font-size:18px}#chronPanel .cr .ln{font-size:13px;color:var(--mist);display:flex;gap:6px;flex-wrap:wrap}#chronPanel .cr .bt{display:flex;gap:6px;grid-row:1/4;grid-column:2}#chronPanel .cr .btn{min-width:0;height:36px;padding:0 12px;font-size:14px}#chronPanel .cr.kept{border-color:var(--brass)}
#chronPanel .empty{color:var(--mist);padding:20px 0}#chronPanel .btns{display:flex;gap:10px;margin-top:14px}`;document.head.appendChild(css)}
/* ---------- the record: both banners ride along; the shelf keeps twenty, the kept ones for good ---------- */
{const c0=chronicle;chronicle=function(){const c=c0();try{c.wave=G.wave;c.waves=G.waves?G.waves.length:0;
    if(typeof plCoop==='function'&&plCoop()&&G.players){c.me=G.me|0;c.zones=G.coop&&G.coop.zones||'split';c.players=G.players.map(p=>{const s={};for(const k of PL_KEYS)if(p[k]!==undefined)s[k]=plClone(p[k]);return{seat:p.seat|0,uid:p.uid||null,name:p.name||'',save:s}})}}catch(e){}return c}}
function chronNext(ch){if(ch&&ch.players&&ch.players.length)PL_NEXT={players:ch.players.map(p=>({seat:p.seat|0,uid:p.uid,name:p.name||'',save:p.save||null,me:p.seat===(ch.me|0)})),zones:ch.zones||'split'}}
{const r0=simReplay;simReplay=function(ch,max){chronNext(ch);return r0.apply(this,arguments)}}
function chronList(){try{const a=JSON.parse(localStorage.getItem(CHRON_KEY)||'[]');return Array.isArray(a)?a:[]}catch(e){return[]}}
function chronSave(a){try{localStorage.setItem(CHRON_KEY,JSON.stringify(a))}catch(e){}}
chronicleKeep=function(){if(G.demo||G.sandbox||SIM.replay||!SIM.log.length||window.HF_WATCH||window.HF_CHRON)return;try{const a=chronList(),c=chronicle();a.push(c);while(a.length>20){const i=a.findIndex(x=>!x.keep);if(i<0)break;a.splice(i,1)}chronSave(a);CHRON_LAST=c.at}catch(e){}};
/* ---------- the shelf and the viewer ---------- */
const CHRON=(()=>{let panel=null,barEl=null;
  const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  function el(){if(panel)return panel;panel=document.createElement('section');panel.className='screen dim';panel.id='sChron';panel.hidden=true;panel.innerHTML='<div class="panel" id="chronPanel"></div>';$('stage').appendChild(panel);
    panel.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;const a=b.dataset.a;if(!a)return;SFX.unlock();SFX.click();act(a,b)});return panel}
  function open(){el();panel.hidden=false;render()}
  function hide(){if(panel)panel.hidden=true}
  function label(c){try{const L=LVL(c.li);let s=LN(L);if(c.ti&&L.trials&&L.trials[c.ti]){const t=L.trials[c.ti];s+=' · '+(t.name||(typeof ruleName==='function'?ruleName(t.vis,L.theme):'trial '+(c.ti+1)))}return s}catch(e){return c.name||''}}
  function when(at){try{const d=new Date(at);return d.toLocaleDateString()+' '+d.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}catch(e){return ''}}
  function render(){const P=$('chronPanel'),all=chronList(),rows=all.map((c,i)=>[c,i]).reverse();
    P.innerHTML=`<h2>Chronicles</h2><p class="sub"><span>The last twenty battles, kept on this phone.</span> <span>Watch one beat for beat, or keep it for good.</span></p>
      <div class="list">${rows.length?rows.map(([c,i])=>{const res=c.end?(c.end.won?'The road held':'The gate fell'):'Left the road';const who=c.players?c.players.map(p=>p.name).filter(Boolean).join(' & '):'';const other=c.sim!==SIM.version()&&c.sim!=='dev';const w=(c.end?c.end.wave:c.wave|0)+1;
        return `<div class="cr${c.keep?' kept':''}"><b>${esc(label(c))}${c.dead?' · <span>the dead world</span>':''}</b><span class="ln"><span>${res}</span><span>·</span><span>Wave ${Math.max(1,w)} of ${c.waves|0}</span><span>·</span><span translate="no">${esc(when(c.at))}</span></span><span class="ln">${who?`<span translate="no">${esc(who)}</span>`:'<span>Alone</span>'}${other?'<span>·</span><span>another version</span>':''}</span>
        <div class="bt"><button class="btn sm" data-a="watch" data-i="${i}" ${other?'disabled':''}>Watch</button><button class="btn ghost sm" data-a="keep" data-i="${i}">${c.keep?'Kept':'Keep'}</button><button class="btn ghost sm" data-a="del" data-i="${i}">Delete</button></div></div>`}).join(''):`<p class="empty">No chronicles yet. Every battle you finish is written down here.</p>`}</div>
      <div class="btns"><button class="btn ghost sm" data-a="close">Close</button></div>`}
  function act(a,b){const i=+b.dataset.i,list=chronList();
    if(a==='close'){hide();return}
    if(a==='watch'){const c=list[i];if(!c)return;hide();watch(c);return}
    if(a==='keep'){const c=list[i];if(!c)return;c.keep=!c.keep;chronSave(list);render();return}
    if(a==='del'){list.splice(i,1);chronSave(list);render();return}}
  /* the viewer: the battle again from its seed and orders, nothing of it written anywhere */
  function watch(ch){if(!ch||!Array.isArray(ch.orders)){note('That chronicle is empty');return false}if(ch.sim!==SIM.version()&&ch.sim!=='dev'){note('That chronicle is from another version of the game');return false}
    if(!ch.sb&&!!ch.dead!==!!deadWorld()){note(ch.dead?'Cross to the dead world to watch it':'Cross to the living world to watch it');return false}
    if(typeof CAMP!=='undefined'&&CAMP.on){note('Leave the camp first');return false}
    HF_CHRON={ch,spd:1,ended:false,won:false,setting:false};(UI.goLater||UI.go)(()=>{setup();bar()});return true}
  function setup(){const H=HF_CHRON;if(!H)return;const ch=H.ch;H.setting=true;try{chronNext(ch);const hero=Save.data.hero;if(ch.hero&&HEROES[ch.hero])Save.data.hero=ch.hero;SIM.next=ch.seed;UI.play(ch.li,ch.ti|0,!!ch.sb,ch.rule||'day');Save.data.hero=hero}finally{H.setting=false}
    SIM.replay=true;SIM.queue=ch.orders.map(o=>Object.assign({},o));SIM.onOrder=()=>true;SIM.cap=Math.max(1,ch.tick|0);H.ended=false;H.won=false;document.body.classList.add('watching');if(UI.clearToasts)UI.clearToasts()}
  function leave(quiet){const H=HF_CHRON;if(!H)return;HF_CHRON=null;SIM.replay=false;SIM.onOrder=null;SIM.cap=Infinity;document.body.classList.remove('watching');barHide();if(!quiet)(UI.goLater||UI.go)(UI.select)}   /* queued: the viewer's own doors may still be closing */
  /* a wave on: beats with the sound off until the wave turns; a wave back: the battle again from the start, then on */
  function jump(d){const H=HF_CHRON;if(!H||H.setting)return;const target=Math.max(0,(G.wave|0)+d);if(d<0)setup();
    const was=!!SFX.muted;try{SFX.setMuted(true)}catch(e){}G.paused=false;let n=0;try{while(G.wave<target&&SIM.tick<SIM.cap&&!H.ended&&n<200000){simBeat();n++}}finally{try{SFX.setMuted(was)}catch(e){}}
    if(UI.clearToasts)UI.clearToasts();bar()}
  function bar(){if(!barEl){barEl=document.createElement('div');barEl.id='watchBar';$('hud').appendChild(barEl);
      barEl.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;SFX.unlock();SFX.click();const a=b.dataset.a;
        if(a==='leave'){if(HF_CHRON)leave();else if(typeof CAMP!=='undefined'&&CAMP.on){CAMP.leave();(UI.goLater||UI.go)(UI.select)}}else if(a==='prev')jump(-1);else if(a==='next')jump(1);else if(a==='spd'&&HF_CHRON){HF_CHRON.spd=+b.dataset.v||1;bar()}})}
    barEl.hidden=false;const H=HF_CHRON;
    if(H){const n=G.waves?G.waves.length:(H.ch.waves|0),w=Math.min(n,Math.max(1,(G.wave|0)+1));
      barEl.innerHTML=`<span><b>Chronicle</b> · ${H.ended?`<span>${H.won?'The road holds':'The gate has fallen'}</span>`:`<span>Wave ${w} of ${n}</span>`}</span><button class="btn ghost sm" data-a="prev" aria-label="Back a wave">◀</button><button class="btn ghost sm" data-a="next" aria-label="On a wave">▶</button><span class="sp" translate="no">${[1,2,4].map(v=>`<button data-a="spd" data-v="${v}" class="${H.spd===v?'on':''}">${v}×</button>`).join('')}</span><button class="btn ghost sm" data-a="leave">Leave</button>`}
    else{const names=(G.players||[]).map(p=>p.name).filter(Boolean).join(' & ');barEl.innerHTML=`<span><b>Watching</b> · <span translate="no">${esc(names)}</span></span><button class="btn ghost sm" data-a="leave">Leave</button>`}}
  function barHide(){if(barEl)barEl.hidden=true}
  /* ---------- hooks ---------- */
  {const s0=simStep;simStep=function(raw){return s0(HF_CHRON&&!G.paused?raw*(HF_CHRON.spd||1):raw)}}
  queueMicrotask(()=>{
    /* a chronicle's end is caught before the end screen (nothing is written); after a real end: Save the chronicle, and nothing to play again for a watcher */
    const e0=UI.end;UI.end=function(won){if(HF_CHRON){HF_CHRON.ended=true;HF_CHRON.won=!!won;G.paused=false;try{bar()}catch(e){}return}const r=e0.apply(this,arguments);
      try{let b=$('bEndK');if(!b){b=document.createElement('button');b.className='btn ghost';b.id='bEndK';$('bEndB').after(b);b.onclick=()=>{SFX.click();const a=chronList(),c=a[a.length-1];if(c&&c.at===CHRON_LAST){c.keep=true;chronSave(a);b.textContent='Kept';b.disabled=true}}}
        const fresh=CHRON_LAST&&Date.now()-CHRON_LAST<8000;b.hidden=!fresh;b.disabled=false;b.textContent='Save the chronicle';if(window.HF_WATCH){$('bEndB').hidden=true;b.hidden=true}}catch(e){}return r};
    const w0=UI.onWave;UI.onWave=function(){const r=w0.apply(this,arguments);if(HF_CHRON||window.HF_WATCH)try{bar()}catch(e){}return r};
    const p0=UI.play;UI.play=function(){if(HF_CHRON&&!HF_CHRON.setting)leave(true);return p0.apply(this,arguments)};
    for(const id of['bQuit','bEndA','bEndC']){const q=$(id);if(q)q.addEventListener('click',()=>{if(HF_CHRON)leave(true)})}
    /* the door on the map, after Play together */
    const bc=$('bCamp')||$('bBook');if(bc&&!$('bChron')){const b=document.createElement('button');b.className='btn ghost sm';b.id='bChron';b.textContent='Chronicles';b.onclick=()=>{SFX.unlock();SFX.click();open()};bc.insertAdjacentElement('afterend',b)}
    const hb=window.hfBack;if(typeof hb==='function')window.hfBack=function(){if(panel&&!panel.hidden){hide();return'ok'}if(HF_CHRON){leave();return'ok'}return hb.apply(this,arguments)};
    /* the omen: a watcher sees the cards, the choice is the players' (or was made long ago) */
    if(typeof omenShow==='function'){const o0=omenShow;omenShow=function(){const r=o0.apply(this,arguments);if(window.HF_WATCH||HF_CHRON){const o=$('omen');if(o){for(const b of o.querySelectorAll('button')){b.disabled=true;b.style.pointerEvents='none'}const p=o.querySelector('p');if(p)p.textContent=HF_CHRON?'The omen as it was chosen.':'The players are choosing.'}}return r}}});
  return{open,hide,watch,leave,jump,bar,barHide,list:chronList,save:chronSave}
})();
if(typeof Lang!=='undefined'&&Lang.add)Lang.add(String.raw`
;; watchers and chronicles (0507-watch.js)
Chronicles
战记

The last twenty battles, kept on this phone.
最近二十场战斗，存在这部手机上。

Watch one beat for beat, or keep it for good.
逐拍回看一场，或永久保留。

The road held
守住了路

The gate fell
城门陷落

Left the road
中途离开

Wave 3 of 9
第 3/9 波

Alone
单人

another version
另一个版本

Watch
回看

Keep
保留

Kept
已保留

Delete
删除

No chronicles yet. Every battle you finish is written down here.
还没有战记。每打完一场都会记在这里。

Chronicle
战记

Back a wave
退一波

On a wave
进一波

Watching
观战中

Save the chronicle
保存战记

That chronicle is empty
这份战记是空的

That chronicle is from another version of the game
这份战记来自另一个游戏版本

Cross to the dead world to watch it
切换到死亡世界才能回看

Cross to the living world to watch it
切换到活着的世界才能回看

Leave the camp first
先离开营地

The omen as it was chosen.
当时选下的预兆。

The players are choosing.
玩家正在选择。
`);
