/* ================= the Courier: the pipe between phones =================
   One small interface over a tree of small nodes, shaped like Firebase's Realtime Database: get, set, update, push, remove, watch (a node and everything
   under it), onChild (each new child of a node, in key order, existing ones first), transaction (claim a node), onDisconnect (what to write when this
   phone vanishes), now. Two carriers: LOCAL, this browser's localStorage and its storage events, for tabs of one browser (tests, a quick try at one desk),
   and FIREBASE (0502b-firebase.js). The camp (0503-camp.js) never knows which one it is talking to. Paths look like 'camps/482917/beat'. */
const Courier={kind:null,uid:null,impl:null,
  /* kind: 'local' or 'firebase'. Resolves to this phone's id (anonymous, stable per browser) */
  async connect(kind,opts){if(this.impl&&this.kind===kind)return this.uid;if(this.impl)this.close();kind=kind||'local';const I=kind==='firebase'?(typeof FirebaseCourier!=='undefined'?FirebaseCourier:null):LocalCourier;if(!I)throw new Error('no carrier '+kind);
    this.impl=I;this.kind=kind;this.uid=await I.connect(opts||{});return this.uid},
  close(){if(this.impl&&this.impl.close)this.impl.close();this.impl=null;this.kind=null;this.uid=null},
  get(p){return this.impl.get(p)},set(p,v){return this.impl.set(p,v)},update(p,o){return this.impl.update(p,o)},push(p,v){return this.impl.push(p,v)},remove(p){return this.impl.remove(p)},
  watch(p,cb){return this.impl.watch(p,cb)},onChild(p,cb){return this.impl.onChild(p,cb)},onConnected(cb){return this.impl.onConnected?this.impl.onConnected(cb):(cb(true),()=>{})},transaction(p,fn){return this.impl.transaction(p,fn)},onDisconnect(p,v){return this.impl.onDisconnect(p,v)},
  now(){return this.impl&&this.impl.now?this.impl.now():Date.now()},
  get online(){return this.impl?this.impl.online!==false:false}};

/* ---------- the local carrier: localStorage keys 'hfnet:<path>', one per written node; other tabs hear the storage event ---------- */
const LocalCourier=(()=>{
  const PRE='hfnet:',BATCH='hfnet~batch';let uid=null,n=0,bn=0,held=null,watchers=[],childW=[],dc=[],boundStorage=false;
  const key=p=>PRE+p,isObj=v=>v&&typeof v==='object'&&!Array.isArray(v);
  function readKey(k){try{const s=localStorage.getItem(k);return s==null?undefined:JSON.parse(s)}catch(e){return undefined}}
  function keysUnder(p){const out=[],pre=key(p)+'/';for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith(pre))out.push(k)}return out}
  /* a node is its own value with everything written below it laid in */
  function get(p){let v=readKey(key(p));const ks=keysUnder(p).sort();
    if(v===undefined&&!ks.length){const seg=p.split('/');for(let i=seg.length-1;i>0;i--){const o=readKey(key(seg.slice(0,i).join('/')));if(o===undefined)continue;let w=o;for(let j=i;j<seg.length&&w!=null;j++)w=isObj(w)?w[seg[j]]:undefined;return w===undefined?null:w}return null}   /* a path inside a node written whole */
    if(!ks.length)return v===undefined?null:v;   /* parents before children: a child written later wins */if(!isObj(v))v={};v=JSON.parse(JSON.stringify(v));
    for(const k of ks){const rest=k.slice(key(p).length+1).split('/');let o=v;for(let i=0;i<rest.length-1;i++){if(!isObj(o[rest[i]]))o[rest[i]]={};o=o[rest[i]]}const w=readKey(k);if(w!==undefined)o[rest[rest.length-1]]=w}return v}
  function fire(k){const p=k.slice(PRE.length);for(const w of watchers.slice()){if(p===w.p||p.startsWith(w.p+'/')||w.p.startsWith(p+'/')){try{w.cb(get(w.p))}catch(e){console.error(e)}}}
    for(const w of childW.slice()){if(!p.startsWith(w.p+'/'))continue;const rest=p.slice(w.p.length+1),child=rest.split('/')[0];if(w.seen.has(child))continue;w.seen.add(child);try{w.cb(child,get(w.p+'/'+child))}catch(e){console.error(e)}}}
  function put(p,v){const k=key(p);for(const c of keysUnder(p))localStorage.removeItem(c);if(v===null||v===undefined)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(v));return k}
  /* one write is one batch: a mark is set before it and cleared after, and other tabs (storage events arrive in order) hold what comes in between,
     so a camp's state and roster written together are seen together */
  function batch(list){localStorage.setItem(BATCH,(uid||'u')+'.'+(bn++));let ks;try{ks=list.map(([p,v])=>put(p,v))}finally{localStorage.removeItem(BATCH)}for(const k of ks)fire(k)}
  function write(p,v){batch([[p,v]])}
  function onStorage(ev){if(ev.key===BATCH){if(ev.newValue==null)flush();else if(!held){const h=held=new Set();setTimeout(()=>{if(held===h)flush()},500)}return}   /* 500 ms: a tab closed mid-batch never clears its mark */
    if(!ev.key||!ev.key.startsWith(PRE))return;if(held)held.add(ev.key);else fire(ev.key)}
  function flush(){const ks=held;held=null;if(ks)for(const k of ks)fire(k)}
  return{online:true,
    async connect(){if(!uid){try{uid=sessionStorage.getItem('hfnet.uid')}catch(e){}if(!uid){uid='u'+Math.random().toString(36).slice(2,10);try{sessionStorage.setItem('hfnet.uid',uid)}catch(e){}}}   /* one id a tab (sessionStorage), so two tabs are two players */
      if(!boundStorage){boundStorage=true;addEventListener('storage',onStorage);const bye=()=>{for(const d of dc)try{write(d.p,d.v)}catch(e){}dc=[]};addEventListener('pagehide',bye);addEventListener('beforeunload',bye)}
      return uid},
    close(){watchers=[];childW=[];dc=[]},
    async get(p){return get(p)},async set(p,v){write(p,v)},async update(p,o){batch(Object.keys(o).map(f=>[p+'/'+f,o[f]]))},
    async push(p,v){const k=Date.now().toString(36).padStart(9,'0')+'-'+uid+'-'+(n++).toString(36).padStart(4,'0');write(p+'/'+k,v);return k},
    async remove(p){write(p,null)},
    watch(p,cb){const w={p,cb};watchers.push(w);queueMicrotask(()=>{try{cb(get(p))}catch(e){console.error(e)}});return()=>{watchers=watchers.filter(x=>x!==w)}},
    onChild(p,cb){const w={p,cb,seen:new Set()};childW.push(w);queueMicrotask(()=>{const pre=key(p)+'/',kids=new Set();for(const k of keysUnder(p))kids.add(k.slice(pre.length).split('/')[0]);for(const c of[...kids].sort()){if(w.seen.has(c))continue;w.seen.add(c);try{cb(c,get(p+'/'+c))}catch(e){console.error(e)}}});return()=>{childW=childW.filter(x=>x!==w)}},
    async transaction(p,fn){const cur=get(p),nv=fn(cur);if(nv===undefined)return{ok:false,value:cur};write(p,nv);return{ok:true,value:nv}},
    onDisconnect(p,v){dc.push({p,v});return()=>{dc=dc.filter(d=>!(d.p===p))}},
    onConnected(cb){queueMicrotask(()=>cb(true));return()=>{}},
    now(){return Date.now()},
    /* tests: wipe every node */
    wipe(){const ks=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith(PRE))ks.push(k)}for(const k of ks)localStorage.removeItem(k)}}
})();
