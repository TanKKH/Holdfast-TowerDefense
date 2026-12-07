/* ================= the Firebase carrier of the Courier =================
   The Courier's interface (0502-courier.js) over Firebase's Realtime Database. The compat SDK (app, auth, database, 12.19.0) is loaded from gstatic
   by three script tags the first time connect runs, because the page runs from file:// in the apps and over http in tests, and nothing here is a
   module. connect({config}) opens the app on the web config (HF_FIREBASE, 0502c-config.js), signs in anonymously (the uid stays with this browser)
   and resolves to the uid; config.emulator or opts.emulator = {host, port, authPort} points it at the local Firebase emulators instead.
   A write resolves when the server has taken it and rejects when the rules (firebase.rules.json) refuse it. Firebase has no undefined, so undefined
   fields are stripped before a write. now() is the server's clock (Date.now() plus .info/serverTimeOffset); online follows .info/connected.
   close() takes every listener off and drops the line, so onDisconnect writes land. */
const FirebaseCourier=(()=>{
  const VER='12.19.0',CDN='https://www.gstatic.com/firebasejs/'+VER+'/firebase-';
  let db=null,auth=null,uid=null,offset=0,onl=false,live=false,subs=[];
  const clean=v=>v===undefined?null:JSON.parse(JSON.stringify(v)),err=e=>console.error('firebase: '+(e&&e.message||e));
  const load=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.async=false;s.onload=ok;s.onerror=()=>no(new Error('cannot load '+src));document.head.appendChild(s)});
  async function sdk(){if(!window.firebase)await load(CDN+'app-compat.js');if(!window.firebase.auth)await load(CDN+'auth-compat.js');if(!window.firebase.database)await load(CDN+'database-compat.js');return window.firebase}
  const ref=p=>db.ref(p);
  /* a listener; off() takes it off, close() takes them all off */
  function on(r,ev,cb){const h=s=>{try{cb(s)}catch(e){console.error(e)}};r.on(ev,h,err);const off=()=>{r.off(ev,h);subs=subs.filter(x=>x!==off)};subs.push(off);return off}
  function open(){if(live)return;live=true;db.goOnline();on(ref('.info/connected'),'value',s=>{onl=!!s.val()});on(ref('.info/serverTimeOffset'),'value',s=>{offset=s.val()||0})}
  /* resolves when the line is up, or after a moment without it (then now() is this phone's clock until the offset comes). A cached value is raised inside on() itself */
  const online=ms=>onl?Promise.resolve():Promise.race([new Promise(r=>{let off=null;off=on(ref('.info/connected'),'value',s=>{if(!s.val())return;r();if(off)off();else queueMicrotask(()=>off())})}),new Promise(r=>setTimeout(r,ms))]);
  return{get online(){return onl},
    async connect(opts){opts=opts||{};if(uid){open();return uid}const F=await sdk(),cfg=Object.assign({},opts.config||{}),em=opts.emulator||cfg.emulator;delete cfg.emulator;
      const app=F.apps.length?F.app():F.initializeApp(cfg);db=app.database();auth=app.auth();
      if(em){db.useEmulator(em.host||'127.0.0.1',em.port||9000);auth.useEmulator('http://'+(em.host||'127.0.0.1')+':'+(em.authPort||9099),{disableWarnings:true})}
      open();let u=await new Promise(r=>{const off=auth.onAuthStateChanged(x=>{off();r(x)},()=>{off();r(null)})});if(!u)u=(await auth.signInAnonymously()).user;uid=u.uid;await online(4000);return uid},
    close(){for(const off of subs.slice())off();subs=[];live=false;onl=false;if(db)db.goOffline()},
    async get(p){return(await ref(p).once('value')).val()},set(p,v){return ref(p).set(clean(v))},update(p,o){return ref(p).update(clean(o)||{})},
    async push(p,v){const r=ref(p).push();await r.set(clean(v));return r.key},
    remove(p){return ref(p).remove()},
    watch(p,cb){return on(ref(p),'value',s=>cb(s.val()))},
    onChild(p,cb){return on(ref(p),'child_added',s=>cb(s.key,s.val()))},
    /* true when the line is up, false when it drops: what was armed with onDisconnect has then fired and must be set again */
    onConnected(cb){return on(ref('.info/connected'),'value',s=>cb(!!s.val()))},
    async transaction(p,fn){const r=await ref(p).transaction(cur=>{const nv=fn(cur);return nv===undefined?undefined:clean(nv)},undefined,false);return{ok:r.committed,value:r.snapshot.val()}},
    onDisconnect(p,v){const d=ref(p).onDisconnect();d.set(clean(v)).catch(err);return()=>{d.cancel().catch(err)}},
    now(){return Date.now()+offset}}
})();
