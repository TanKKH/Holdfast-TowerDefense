/* ================= the muster roll: the battle written to a page, and read back =================
   ROLL.page() writes everything that is the battle (G without its screen-only fields, KIT, the beats and the dice) as plain data: every object once,
   numbered, references as {$r:n}; things the battle only points at and never owns (the road's paths, the enemy, tower, hero and event tables, the
   level itself) as {$x:key}, looked up again on the other side; Sets and Maps kept; canvases, functions and _caches left out and rebuilt on demand.
   ROLL.restore(page) puts it back into a battle set up for the same road. Used to resume a battle the app was killed in ("A battle waits",
   rollBar), to catch a phone up from the host's page in a camp, and to put a drifted battle back in step.
   Not on the page: blood on the ground in the dead world, pieces of the dying, floating words, particles, and the side roads' "later" closures
   (KIT.later: a rockfall's second stones are lost on a resume). */
const ROLL=(()=>{
  const SKIP_G=new Set(['me','L','mode','demo','demoFoes','sel','pick','preview','cast','ptr','hover','heroSel','inspect','shake','flash','parts','texts','dying','rev','testRev','demoT','demoQ','demoIn','demoLast','paused','speed']);
  const SKIP_KIT=new Set(['later']);   /* scq is the Dunes marksman's state, not a cache */
  let EXT=null,EXTR=null,miss=[];
  const reg=(k,o)=>{if(o&&typeof o==='object'&&!EXT.has(o)){EXT.set(o,k);EXTR.set(k,o)}};
  function regDeep(k,o,depth){if(!o||typeof o!=='object'||EXT.has(o)||isNode(o))return;reg(k,o);if(depth<=0)return;
    if(Array.isArray(o)){for(let i=0;i<o.length;i++)regDeep(k+'.'+i,o[i],depth-1)}else for(const f in o)if(Object.prototype.hasOwnProperty.call(o,f))regDeep(k+'.'+f,o[f],depth-1)}
  const T=()=>{const t={TOWERS,ENEMIES,ZENEMIES,HEROES,DIFFS,SPOT,GOODS,LEVELS,RULES};const add=(n,v)=>{if(v!==undefined)t[n]=v};
    add('ENGINE',typeof ENGINE!=='undefined'?ENGINE:undefined);add('EVENTS',typeof EVENTS!=='undefined'?EVENTS:undefined);add('LM',typeof LM!=='undefined'?LM:undefined);add('SPELL_BY',typeof SPELL_BY!=='undefined'?SPELL_BY:undefined);add('SPELLS',typeof SPELLS!=='undefined'?SPELLS:undefined);
    add('STAR_RANK',typeof STAR_RANK!=='undefined'?STAR_RANK:undefined);add('ROLES',typeof ROLES!=='undefined'?ROLES:undefined);add('SIDE',typeof SIDE!=='undefined'?SIDE:undefined);add('ARCS',typeof ARCS!=='undefined'?ARCS:undefined);add('SPECIALS',typeof SPECIALS!=='undefined'?SPECIALS:undefined);add('TREE',typeof TREE!=='undefined'?TREE:undefined);return t};
  function externals(){EXT=new Map();EXTR=new Map();const L=G.L;if(L){reg('L',L);for(const f in L)if(Object.prototype.hasOwnProperty.call(L,f))regDeep('L.'+f,L[f],1)}const t=T();for(const n in t)regDeep(n,t[n],3)}
  const isNode=o=>(typeof HTMLElement!=='undefined'&&o instanceof HTMLElement)||(typeof CanvasRenderingContext2D!=='undefined'&&o instanceof CanvasRenderingContext2D)||(typeof ImageData!=='undefined'&&o instanceof ImageData)||(typeof ImageBitmap!=='undefined'&&o instanceof ImageBitmap)||ArrayBuffer.isView(o)||o instanceof ArrayBuffer||(typeof WebGLTexture!=='undefined'&&o instanceof WebGLTexture)||(typeof Audio!=='undefined'&&o instanceof Audio);
  function pack(root){externals();const objs=[],idx=new Map(),todo=[],fns=new Set();
    const ref=v=>{if(v===undefined)return{$u:1};if(v===null)return null;const ty=typeof v;if(ty==='number')return isFinite(v)?v:{$n:String(v)};if(ty!=='object'){if(ty==='function'){return{$u:1}}return v}
      const x=EXT.get(v);if(x!==undefined)return{$x:x};if(isNode(v))return{$u:1};let i=idx.get(v);if(i===undefined){i=objs.length;idx.set(v,i);objs.push(null);todo.push(v)}return{$r:i}};
    const r0=ref(root);while(todo.length){const o=todo.shift(),i=idx.get(o);let out;
      if(o instanceof Set)out={$set:[...o].map(ref)};else if(o instanceof Map)out={$map:[...o].map(([k,v])=>[ref(k),ref(v)])};
      else if(Array.isArray(o))out={$a:o.map(ref)};else{const q={};for(const f in o){if(!Object.prototype.hasOwnProperty.call(o,f)||f[0]==='_')continue;const v=o[f];if(typeof v==='function'){fns.add(f);continue}q[f]=ref(v)}out={$o:q}}
      objs[i]=out}
    return{root:r0,objs,fns:[...fns]}}
  function unpack(d){externals();miss=[];const objs=d.objs.map(o=>o.$set?new Set():o.$map?new Map():o.$a?[]:{});
    const val=v=>{if(v===null||typeof v!=='object')return v;if(v.$r!==undefined)return objs[v.$r];if(v.$x!==undefined){const o=EXTR.get(v.$x);if(o===undefined)miss.push(v.$x);return o}if(v.$n!==undefined)return +v.$n;if(v.$u!==undefined)return undefined;return v};
    d.objs.forEach((o,i)=>{const t=objs[i];if(o.$set){for(const v of o.$set)t.add(val(v))}else if(o.$map){for(const[k,v]of o.$map)t.set(val(k),val(v))}else if(o.$a){for(let j=0;j<o.$a.length;j++)t[j]=val(o.$a[j])}else{for(const f in o.$o)t[f]=val(o.$o[f])}});
    return{root:val(d.root),miss}}
  /* the page of the battle that is running now */
  function page(){const g={};for(const f in G){if(SKIP_G.has(f)||!Object.prototype.hasOwnProperty.call(G,f))continue;g[f]=G[f]}const kit={};for(const f in KIT){if(SKIP_KIT.has(f))continue;kit[f]=KIT[f]}
    const root={g,kit,sim:{tick:SIM.tick,nid:SIM.nid,seed:SIM.seed,rng:SIM.rng?SIM.rng.s:0,log:SIM.log,hashes:SIM.hashes}};const d=pack(root);
    return{v:1,sim:SIM.version(),li:G.li,ti:G.ti,rule:G.rule,sb:!!G.sandbox,dead:!!G.dead,hero:G.hero?G.hero.kind:null,wave:G.wave,waves:G.waves?G.waves.length:0,time:G.time,tick:SIM.tick,at:Date.now(),fns:d.fns,data:d}}
  /* into a battle that UI.play has just set up for the same road and trial */
  function restore(p){const r=unpack(p.data),root=r.root;for(const f in root.g)G[f]=root.g[f];for(const f in root.kit)KIT[f]=root.kit[f];if(KIT.later)KIT.later=[];else if('later'in KIT)KIT.later=[];
    const s=root.sim;SIM.tick=s.tick|0;SIM.nid=s.nid|0;SIM.seed=s.seed|0;SIM.rng=new RNG(0);SIM.rng.s=s.rng|0;SIM.log=s.log||[];SIM.hashes=s.hashes||[];SIM.bank=0;SIM.queue=[];
    G.parts=[];G.texts=[];G.dying=[];G.sel=null;G.pick=null;G.preview=null;G.cast=false;G.heroSel=false;G.shake=0;G.flash=0;G.paused=false;G.speed=1;
    /* a page taken while an omen was open: the cards again (drawn off the battle's dice: the pick is an order that names the spell, so any deck will do) */
    if(G.omenOn&&typeof omenShow==='function'&&typeof omenDeck==='function'){const w=SIM.in;SIM.in=0;try{omenShow(omenDeck())}catch(e){G.omenOn=false}finally{SIM.in=w}}
    return r.miss}
  return{pack,unpack,page,restore,get missing(){return miss}}
})();

/* ---------- a battle the phone killed: written at every wave and when the app leaves the screen, offered again on the map ---------- */
const ROLL_KEY='holdfast.battle';let rollCache=undefined;
function rollStored(){if(rollCache!==undefined)return rollCache;try{const s=localStorage.getItem(ROLL_KEY);rollCache=s?JSON.parse(s):null}catch(e){rollCache=null}return rollCache}
function rollAutosave(){if(!SIM.on||G.mode!=='play'||G.demo||G.sandbox||SIM.replay||G.over||G.endT!=null||G.won||G.rev)return false;
  try{const p=ROLL.page();localStorage.setItem(ROLL_KEY,JSON.stringify(p));rollCache=p;return true}catch(e){return false}}
function rollClear(){rollCache=null;try{localStorage.removeItem(ROLL_KEY)}catch(e){}}
/* the roll is good for this save: the same build, the same world, not finished */
function rollGood(p){return !!(p&&p.v===1&&p.sim===SIM.version()&&!p.sb&&!!p.dead===(typeof isSide==='function'&&isSide(p.li)?false:!!deadWorld())&&p.data&&p.wave<p.waves)}
function rollResume(){const p=rollStored();if(!rollGood(p))return false;const hero=Save.data.hero;if(p.hero&&HEROES[p.hero])Save.data.hero=p.hero;SIM.next=p.seed;
  UI.go(()=>{UI.play(p.li,p.ti,false,p.rule);Save.data.hero=hero;const miss=ROLL.restore(p);camReset();if(typeof spellsHud==='function')spellsHud();UI.clearToasts();UI.onWave();UI.tick();
    if(miss.length)console.warn('roll: not found',miss);UI.banner('The battle goes on','Wave '+(G.wave+1)+' of '+G.waves.length);rollAutosave()});return true}
/* every wave (a moment later, so the wave's own work is not held up), and when the app goes to the background */
{const w0=startWave;startWave=function(){const w=G.wave;const r=w0.apply(this,arguments);if(G.wave!==w&&!SIM.replay)setTimeout(rollAutosave,0);return r}}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&G.mode==='play')rollAutosave()});
/* a new battle (not the title's, not the sandbox) makes the old page stale; the end of one, or leaving it, throws it away */
{const s0=setupLevel;setupLevel=function(i,demo,ti,sandbox,vis){if(!demo&&!sandbox&&!SIM.replay)rollClear();return s0(i,demo,ti,sandbox,vis)}}
queueMicrotask(()=>{const e0=UI.end;UI.end=function(){if(!G.demo&&!G.sandbox)rollClear();return e0.apply(this,arguments)};   /* UI comes last in the build */
  const q=$('bQuit');if(q)q.addEventListener('click',()=>{if(G.mode==='play'&&!G.sandbox)rollClear()});
  const sel=$('sSelect');if(sel)new MutationObserver(()=>{if(!sel.hidden)rollBar()}).observe(sel,{attributes:true,attributeFilter:['hidden']})});
/* the bar on the map */
function rollBar(){const sel=$('sSelect');if(!sel)return;let bar=$('rollBar');if(!bar){bar=document.createElement('div');bar.id='rollBar';bar.className='rollBar';bar.hidden=true;sel.appendChild(bar);
    const st=document.createElement('style');st.textContent=`.rollBar{position:absolute;left:50%;top:74px;transform:translateX(-50%);z-index:4;display:flex;gap:10px;align-items:center;padding:8px 10px 8px 16px;border-radius:12px;background:rgba(18,14,32,.86);border:2px solid #c9a24a;box-shadow:0 4px 0 #10132a,0 0 0 1px rgba(255,236,190,.12) inset;color:#f7edd3;font-weight:700;font-size:17px;white-space:nowrap}
.rollBar b{color:#ffd36b}.rollBar .btn{min-width:0}@media (max-width:900px){.rollBar{top:70px;font-size:15px}}`;document.head.appendChild(st)}
  const p=rollStored(),ok=rollGood(p);bar.hidden=!ok;if(!ok)return;let name='';try{name=LN(LVL(p.li))}catch(e){name=''}
  bar.innerHTML=`<span>A battle waits</span><b>${name}</b><span>Wave</span><b>${(p.wave|0)+1} / ${p.waves}</b><button class="btn sm" id="rollGo">Continue</button><button class="btn ghost sm" id="rollNo">Discard</button>`;
  $('rollGo').onclick=()=>{SFX.unlock();SFX.click();rollResume()};$('rollNo').onclick=()=>{SFX.unlock();SFX.click();rollClear();rollBar()}}
if(typeof Lang!=='undefined'&&Lang.add)Lang.add(String.raw`
;; the muster roll's bar on the map (0501-roll.js)
A battle waits
有一场战斗在等你

Wave
波次

Continue
继续

Discard
放弃

The battle goes on
战斗继续
`);
