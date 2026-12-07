/* ================= the camp: two phones, one battle =================
   A camp is a node in the Courier's tree: camps/{code} {v, sim, host, state: camp|battle|ended, li, ti, dead, seed, started, pause, save, at},
   seats/{uid} {name, ready, seat, gone, save}, beat {t, seq, spd, end} (the host, 5 times a second, and once more when the battle ends),
   inbox/{uid}/{push} (a guest's orders), log/{seq} {at, by, k...} (every order, stamped by the host with the beat it runs on: the host's beat + DELAY),
   sync/{uid} {t, h} (a guest's fingerprint once a second), roll {t, seq, page} (the host's muster roll every ten seconds), resync/{uid} {t, seq, n}
   (the host telling a guest to read the roll), ctl/{push} (a guest asking the host to pause). presence/{uid} {on, at} is kept by onDisconnect and
   armed again when the line comes back. The host runs the battle as if alone; a guest runs the same beats but never past the host's last beat
   (SIM.cap), and sends its taps to the host instead of running them. Each seat's save is frozen into camps/{code}/roster at Start and the sim reads
   each owner's copy (0505-banners.js); a guest borrows only the host's difficulty and world, and keeps the stars, gems and supplies it ends with.
   A host that finds another name in camps/{code}/host (a hand-over while it was away) becomes a guest of the new host. */
const CAMP=(()=>{
  const DELAY=15,BEAT_EVERY=12,ROLL_EVERY=600,AT_EVERY=18000,KEY_NAME='holdfast.name',KEY_CODE='holdfast.camp';
  const C={on:false,inBattle:false,host:false,code:null,uid:null,kind:null,camp:null,seats:{},view:null,seq:0,orders:[],lastBeat:0,lastBeatAt:0,lastSync:{},resyncs:0,lastResync:0,ownSave:null,borrowed:null,stats:{sent:0,got:0,resync:0},lantern:'off',unsub:[],timers:[],applyingPause:false,err:null,errSub:null,lastSyncAt:0,startAt:0,presence:{},rejoining:false,curtainOn:false,config:null,goOn:false,lampPaused:false,hostSince:0,dcs:[],armed:false,began:false,endStars:0,endLegend:false,leaving:false,watch:false,watchers:{},roadsX:0,endBeat:0,endLoad:false};
  const path=(...a)=>'camps/'+C.code+(a.length?'/'+a.join('/'):'');
  const pad=n=>String(n).padStart(6,'0');
  const name=()=>{let n='';try{n=localStorage.getItem(KEY_NAME)||''}catch(e){}return n||('Warden '+(C.uid||'').replace(/[^0-9a-z]/gi,'').slice(-3).toUpperCase())};
  const setName=n=>{try{localStorage.setItem(KEY_NAME,n)}catch(e){}};
  const carrier=()=>typeof HF_FIREBASE!=='undefined'&&HF_FIREBASE&&HF_FIREBASE.apiKey?'firebase':'local';
  const clone=v=>JSON.parse(JSON.stringify(v));
  /* the part of a save a battle reads (the host's, borrowed by a guest for the battle) */
  const SAVE_KEYS=['hero','kit','favs','up','inv','diff','stars','legend','dstars','dleg','dstars2','dleg2','side','sideAll','dead','world','tree','tw','hauto'];   /* hauto: the hero's auto skills (0505x-hauto.js) */
  const saveSubset=()=>{const o={};for(const k of SAVE_KEYS)if(Save.data[k]!==undefined)o[k]=clone(Save.data[k]);return o};
  const HOST_KEYS=['diff','dead','world'];   /* what a guest borrows from the host for the battle (the rest is its own seat's, read by the sim through G.players) */
  const seatRec=(seat,ready)=>({name:name(),ready,seat,at:Courier.now(),save:saveSubset(),hero:Save.data.hero||'warden',castellan:(typeof HFC!=='undefined'&&HFC.is())||null});
  /* the seats as they are now, in seat order: the roster the battle is set up from, the same on every phone */
  function rosterNow(){const out=[];for(const uid in C.seats){const s=C.seats[uid];if(!s||s.gone)continue;out.push({uid,name:s.name||'',seat:s.seat|0,save:uid===C.uid?saveSubset():(s.save||null)})}out.sort((a,b)=>(a.seat-b.seat)||(a.uid<b.uid?-1:1));return out}
  /* the players of the battle about to start (0505-banners.js reads PL_NEXT in setupLevel) */
  function plNext(camp){const r=camp&&camp.roster;if(!r)return;const list=(Array.isArray(r)?r:Object.values(r)).filter(Boolean).sort((a,b)=>((a.seat|0)-(b.seat|0))||(a.uid<b.uid?-1:1));
    PL_NEXT={players:list.map(p=>({seat:p.seat|0,uid:p.uid,name:p.name||'',save:p.save||null,me:p.uid===C.uid})),zones:camp.zones||'split'}}
  const guestStars=()=>{for(const uid in C.seats){if(uid===C.uid)continue;const s=C.seats[uid];if(s&&!s.gone&&s.save&&s.save.stars)return s.save.stars}return null};
  /* Firebase keeps no empty object or list, so a fresh host's up:{} or favs:[] arrives missing: every key starts from a blank save, then the host's values */
  function borrow(sub){if(C.ownSave)return;C.ownSave=Save.data;const b=clone(Save.data),blank=Save.blank();sub=sub||{};
    for(const k of HOST_KEYS){const v=sub[k]!==undefined?sub[k]:blank[k];if(v===undefined)delete b[k];else b[k]=clone(v)}if(!Array.isArray(b.favs))b.favs=[];if(!Array.isArray(b.kit))b.kit=Object.values(b.kit||{});
    b.gems=Save.data.gems;b.seen=Object.assign({},Save.data.seen);Save.data=b;C.borrowed=clone(b);C.store0=Save.store;Save.store=function(){}}
  /* the stars this battle earned, as UI.end counts them (05-ui.js), while the battle's result is still at hand */
  function battleStars(){try{if(!(G.won&&!G.over)||G.sandbox||G.testRev)return 0;const lim=G.mod.lives,df=G.diff;return Math.min(df.cap,lim<=5?3:G.lives>=Math.ceil(lim*.85)?3:G.lives>=Math.ceil(lim*.45)?2:1)}catch(e){return 0}}
  function giveBack(){if(!C.ownSave)return;const b=Save.data,own=C.ownSave,was=C.borrowed;Save.data=own;Save.store=C.store0;C.ownSave=null;if(C.watch){C.endStars=0;C.endLegend=false;return}   /* a watcher played nothing: its save is its own again, untouched */
    /* what the battle won goes to the guest's own save: this road's stars and crown at most, gems and sightings added */
    try{const n=C.endStars|0,leg=!!C.endLegend,li=G.li,ti=G.ti|0;
      if(n>0){if(typeof isSide==='function'&&isSide(li)){const r=own.side[li]||(own.side[li]={s:[0,0,0,0],l:[0,0,0,0]});r.s[ti]=Math.max(r.s[ti]|0,n);if(leg)r.l[ti]=1}
        else if(G.dead){const S=ti?'dstars2':'dstars',L=ti?'dleg2':'dleg';own[S][li]=Math.max(own[S][li]|0,n);if(leg)own[L][li]=1}
        else{own.stars[li][ti]=Math.max(own.stars[li][ti]|0,n);if(leg)own.legend[li][ti]=1}}
      own.gems+=Math.max(0,(b.gems|0)-(was.gems|0));for(const k in b.seen)own.seen[k]=1;if(b.inv)own.inv=clone(b.inv);
      /* the crossing (the Hollowing, the dawn) goes home too, when the guest stood where the battle began */
      if(own.dead===was.dead&&own.world===was.world&&(b.dead!==was.dead||b.world!==was.world)){own.dead=b.dead;own.world=b.world;own.dstory=b.dstory;own.dawn=b.dawn}}catch(e){console.error(e)}C.endStars=0;C.endLegend=false;Save.store()}
  /* ---------- the tree ---------- */
  const sub=u=>{C.unsub.push(u);return u};
  function stop(){for(const u of C.unsub)try{u()}catch(e){}C.unsub=[];for(const t of C.timers)clearInterval(t);C.timers=[]}
  async function connect(){if(C.uid)return C.uid;C.kind=carrier();C.uid=await Courier.connect(C.kind,{config:typeof HF_FIREBASE!=='undefined'?HF_FIREBASE:null});try{C.config=await Courier.get('config')}catch(e){C.config=null}return C.uid}
  const allowed=()=>!(C.config&&C.config.on===false);
  const closed=()=>{C.err=(C.config&&C.config.notice)||'Play together is closed for now';C.errSub=null;render()};
  async function freeCode(){for(let i=0;i<8;i++){const code=String(100000+Math.floor(_MR()*900000));if(!(await Courier.get('camps/'+code)))return code}throw new Error('no free code')}
  function stageOptions(){const out=[],dead=deadWorld(),gs=dead?null:guestStars(),gOpen=i=>!!(gs&&gs[i]&&gs[i][0]>0);LEVELS.forEach((L,i)=>{const mine=i===0||wonDay(i-1),open=mine||gOpen(i-1);if(!open)return;const st=starsOf(i);const n=dead?1:4;for(let j=0;j<n;j++){if(j>0&&!(st[0]>0||gOpen(i)))continue;out.push({li:i,ti:j,label:LN(L)+(j?' · '+(L.trials[j]&&L.trials[j].name||'trial '+(j+1)):'')+(mine?'':' · new to you')})}});
    if(typeof SIDE!=='undefined'&&typeof sideOpen==='function')for(const L of SIDE){if(!sideOpen(L.id))continue;out.push({li:L.id,ti:0,label:LN(L)})}return out}
  async function host(){await connect();if(!allowed()){closed();return}C.code=await freeCode();C.host=true;C.on=true;C.hostSince=Courier.now();const st=stageOptions()[0]||{li:0,ti:0};
    const camp={v:1,sim:SIM.version(),host:C.uid,state:'camp',li:st.li,ti:st.ti,dead:!!deadWorld(),seed:(_MR()*0x7fffffff)|0,at:Courier.now(),pause:0,save:saveSubset(),lang:Lang.cur,zones:'split',watch:'open',dials:(C.config&&C.config.dials)||null};
    await Courier.set(path(),camp);await Courier.set(path('seats',C.uid),seatRec(0,true));try{localStorage.setItem(KEY_CODE,C.code)}catch(e){}
    presence();listen();C.view='lobby';render()}
  async function join(code){await connect();if(!allowed()){closed();return false}code=String(code||'').replace(/\D/g,'');C.errSub=null;if(code.length!==6){C.err='Six digits, please';render();return false}const camp=await Courier.get('camps/'+code);
    if(!camp){C.err='No camp with that code';render();return false}if(camp.sim!==SIM.version()){C.err='Your games differ. Update both, then try again';C.errSub=camp.sim+' / '+SIM.version();render();return false}
    if(!!camp.dead!==!!deadWorld()){C.err=camp.dead?'That camp is in the dead world; cross over first':'That camp is in the living world; cross over first';render();return false}
    if(camp.state!=='camp'&&camp.state!=='battle'){C.err='That camp is over';render();return false}
    /* a seat while one is free and the battle has not begun; otherwise a watcher's place, while the host keeps the camp open to watchers (four at most) */
    const taken=Object.values(camp.seats||{}).filter(x=>x&&!x.gone).length,asWatcher=camp.state==='battle'||taken>=2;
    if(asWatcher){if(camp.watch==='none'&&!(typeof HFC!=='undefined'&&HFC.is())){C.err=camp.state==='battle'?'That battle has already begun':'That camp is full';render();return false}
      if(Object.values(camp.watchers||{}).filter(w=>w&&!w.gone).length>=4){C.err='That camp has four watchers already';render();return false}
      C.code=code;C.host=false;C.watch=true;C.on=true;C.camp=camp;if(camp.state==='battle')C.began=true;
      try{await Courier.set(path('watchers',C.uid),{name:name(),at:Courier.now(),castellan:(typeof HFC!=='undefined'&&HFC.is())||null})}catch(e){C.on=false;C.watch=false;C.began=false;C.code=null;C.camp=null;C.err=/PERMISSION/i.test(String(e&&e.message||e))?"That camp's fire does not take watchers yet":String(e&&e.message||e);render();return false}   /* the database's rules without watchers/{uid} (an older rules file) */
      try{localStorage.setItem(KEY_CODE,C.code)}catch(e){}
      presence();listen();C.view='lobby';C.err=null;if(camp.state==='battle')startWatch(camp,true);else render();return true}
    C.code=code;C.host=false;C.on=true;C.camp=camp;await Courier.set(path('seats',C.uid),seatRec(1,false));try{localStorage.setItem(KEY_CODE,C.code)}catch(e){}
    presence();listen();C.view='lobby';C.err=null;render();return true}
  const remembered=()=>{try{return localStorage.getItem(KEY_CODE)}catch(e){return null}};
  const forget=()=>{try{localStorage.removeItem(KEY_CODE)}catch(e){}};
  /* back after a reload or a kill: the code is remembered on the phone. In the camp: the seat again. In the battle: only a seat that was there, with the
     host's roll and the log since (a stranger with the code cannot walk into a battle) */
  async function rejoin(code){try{await connect();code=code||remembered();if(!code)return false;const camp=await Courier.get('camps/'+code);
      if(!camp||camp.state==='ended'||camp.sim!==SIM.version()){forget();note('That camp is over');return false}
      const hasSeat=!!(camp.seats&&camp.seats[C.uid]),wasW=!hasSeat&&!!(camp.watchers&&camp.watchers[C.uid]);
      if(camp.state!=='camp'&&!hasSeat&&!wasW){forget();note('That battle has already begun');return false}
      C.code=code;C.camp=camp;C.on=true;C.watch=wasW;C.host=!wasW&&camp.host===C.uid;if(C.host)C.hostSince=Courier.now();C.rejoining=true;
      if(wasW)await Courier.set(path('watchers',C.uid),{name:name(),at:Courier.now(),castellan:(typeof HFC!=='undefined'&&HFC.is())||null});else await Courier.set(path('seats',C.uid),seatRec(C.host?0:1,true));presence();
      if(camp.state==='camp'){listen();C.view='lobby';el();panel.hidden=false;render();C.rejoining=false;return true}
      C.began=true;if(wasW){listen();startWatch(camp,true);return true}
      (UI.goLater||UI.go)(async()=>{try{if(!C.host)borrow(camp.save);plNext(camp);SIM.next=camp.seed;C.orders=[];C.seq=0;C.lastBeat=0;C.lastBeatAt=C.startAt=C.lastSyncAt=performance.now();C.stats={sent:0,got:0,resync:0};UI.play(camp.li,camp.ti,false,'day');C.inBattle=true;SIM.queueing=true;SIM.cap=0;hide();lantern(true);$('bRestart').hidden=true;$('bSpeed').hidden=false;listen();
          if(C.host){const off=sub(Courier.onChild(path('log'),(k,o)=>{if(!o||typeof o.k!=='string')return;C.orders.push(o);if(o.at>=SIM.tick)SIM.queue.push(o)}));await loadRoll(true);off();C.unsub=C.unsub.filter(u=>u!==off);   /* a host's own writes echo back: the listener was for the replay only */
            C.seq=C.orders.reduce((m,o)=>Math.max(m,(o.seq|0)+1),0);
            /* the roll may be ten seconds old: run through the log to the last beat the old host wrote, so no new order is stamped behind the guest */
            let lb=null;try{lb=await Courier.get(path('beat'))}catch(e){}if(lb&&!lb.end&&(lb.t|0)>SIM.tick)simRun((lb.t|0)-SIM.tick);C.startAt=C.lastSyncAt=performance.now();
            SIM.cap=Infinity;SIM.onOrder=sendOrder;SIM.onBeat=onBeat;hostStart();Courier.update(path(),{pause:G.paused?1:0}).catch(()=>{})}   /* the old page paused the camp as it went (the screen hid): the pause is the host's, and this host is not paused */
          else{SIM.onOrder=sendOrder;SIM.onBeat=onBeat;guestStart();await loadRoll(true)}
          UI.banner('Back at the camp','Camp '+C.code)}catch(e){console.error(e);note('The camp could not be rejoined');leave(true)}finally{C.rejoining=false}});return true}
    catch(e){console.error(e);C.rejoining=false;note('The camp could not be rejoined');return false}}
  /* what this phone leaves behind when it vanishes: presence off and the seat marked gone. Armed again every time the line comes back (a blip fires them) */
  function presence(){for(const c of C.dcs)try{c()}catch(e){}C.dcs=[];C.dcs.push(Courier.onDisconnect('presence/'+C.uid,{on:false,at:Courier.now()}));Courier.set('presence/'+C.uid,{on:true,at:Courier.now()}).catch(()=>{});C.dcs.push(Courier.onDisconnect(path(C.watch?'watchers':'seats',C.uid,'gone'),1))}
  const onCamp=camp=>{
      /* the node reads as gone: ask the server once before believing it (the SDK shows a refused delete as gone for a moment, then takes it back) */
      if(!camp){if(C.on&&!C.host&&!C.leaving){C.leaving=true;setTimeout(async()=>{let v=null;try{v=await Courier.get(path())}catch(e){}C.leaving=false;if(!v&&C.on&&!C.host){note('The camp is gone');leave(true)}},600)}return}const was=C.camp;C.camp=camp;
      if(C.host&&camp.host&&camp.host!==C.uid){becomeGuest(camp);return}   /* the chair was taken while this phone was away */
      if(camp.state==='battle'&&!C.inBattle&&!C.began)begin();if(C.inBattle&&!C.host&&was&&!!was.pause!==!!camp.pause){C.applyingPause=true;try{UI.pause(!!camp.pause)}finally{C.applyingPause=false}}
      if(camp.state==='ended'&&C.inBattle&&!C.host&&!G.over&&!G.won){note('The host has left the battle')}render()};
  /* in the battle the node also carries the beat, the log, the fingerprints and the roll (the packed battle, every ten seconds): only the three fields the battle reads are watched then */
  const narrow=()=>{for(const k of['host','state','pause'])sub(Courier.watch(path(k),v=>{if(!C.on)return;if(k==='host'&&v==null){onCamp(null);return}onCamp(Object.assign({},C.camp||{},{[k]:v}))}))};
  function listen(){if(C.began||C.inBattle)narrow();else{let off=null;off=sub(Courier.watch(path(),camp=>{onCamp(camp);if(C.began&&off){const o=off;off=null;o();C.unsub=C.unsub.filter(u=>u!==o);narrow()}}))}
    sub(Courier.watch(path('seats'),s=>{C.seats=s||{};render();if(C.host&&C.inBattle)hostSeats()}));
    sub(Courier.watch(path('watchers'),w=>{C.watchers=w||{};render();if(C.host&&C.inBattle)hostSeats()}));
    sub(Courier.watch('presence',p=>{C.presence=p||{}}));
    C.armed=false;sub(Courier.onConnected(on=>{if(!C.on)return;if(on&&C.armed){presence();Courier.update(path(C.watch?'watchers':'seats',C.uid),{gone:null,at:Courier.now()}).catch(()=>{})}if(on)C.armed=true}))}
  /* ---------- the battle ---------- */
  function begin(){C.began=true;const camp=C.camp;if(C.watch){startWatch(camp,false);return}
    (UI.goLater||UI.go)(()=>{if(!C.host)borrow(camp.save);plNext(camp);SIM.next=camp.seed;C.orders=[];C.seq=0;C.lastBeat=0;C.lastBeatAt=C.startAt=C.lastSyncAt=performance.now();C.stats={sent:0,got:0,resync:0};UI.play(camp.li,camp.ti,false,'day');C.inBattle=true;SIM.queueing=true;SIM.cap=C.host?Infinity:0;SIM.onOrder=sendOrder;SIM.onBeat=onBeat;hide();lantern(true);$('bSpeed').hidden=false;$('bRestart').hidden=true;
      if(C.host)hostStart();else guestStart();UI.banner('The camp marches','Camp '+C.code)})}
  /* a watcher's battle: the players' roster, the host's roll and log, the beat as a guest; its taps are swallowed, its pings and phrases sent (watcherOrder) */
  function startWatch(camp,late){C.rejoining=true;(UI.goLater||UI.go)(async()=>{try{borrow(camp.save);plNext(camp);SIM.next=camp.seed;C.orders=[];C.seq=0;C.lastBeat=0;C.lastBeatAt=C.startAt=C.lastSyncAt=performance.now();C.stats={sent:0,got:0,resync:0};window.HF_WATCH=true;
      UI.play(camp.li,camp.ti,false,'day');C.inBattle=true;SIM.queueing=true;SIM.cap=0;SIM.onOrder=watcherOrder;SIM.onBeat=onBeat;hide();lantern(true);$('bRestart').hidden=true;document.body.classList.add('watching');guestStart();if(late)await loadRoll(true);
      if(typeof CHRON!=='undefined'&&CHRON.bar)CHRON.bar();UI.banner('You are watching','Camp '+C.code)}catch(e){console.error(e);note('The camp could not be watched');leave(true)}finally{C.rejoining=false}})}
  function watcherOrder(o){if(!C.inBattle)return undefined;if(o&&(o.k==='ping'||o.k==='say'||o.k==='god'))return sendOrder(o);return true}
  /* the host: stamps every order with its beat, writes the beat five times a second and the roll every ten, watches the fingerprints */
  function hostStart(){hostSeats();sub(Courier.watch(path('sync'),all=>{if(!all)return;for(const uid in all){const v=all[uid];if(!v||uid===C.uid)continue;if(C.lastSync[uid]===v.t)continue;C.lastSync[uid]=v.t;C.lastSyncAt=performance.now();C.goOn=false;check(uid,v)}}));
    sub(Courier.onChild(path('ctl'),(k,o)=>{if(!o||(+o.at||0)<C.hostSince||handled.has('c'+k))return;handled.add('c'+k);Courier.remove(path('ctl',k)).catch(()=>{});if(o.k==='pause'){UI.pause(!!o.on)}}))}
  /* each request is handled once: a refused delete would bring the child back (the SDK undoes its guess), not a second handling */
  const handled=new Set();
  const inboxOn={};
  function hostSeats(){const all={};for(const u in C.seats)all[u]=false;for(const u in C.watchers)if(!(u in all))all[u]=true;
    for(const uid in all){if(uid===C.uid||inboxOn[uid])continue;inboxOn[uid]=true;const isW=all[uid];sub(Courier.onChild(path('inbox',uid),(k,o)=>{if(!o||typeof o.k!=='string'||handled.has(uid+'/'+k))return;handled.add(uid+'/'+k);Courier.remove(path('inbox',uid,k)).catch(()=>{});if((+o.ts||0)<C.hostSince)return;
      if(o.k==='god'&&!(((isW?C.watchers:C.seats)[uid]||{}).castellan===true&&!(C.config&&C.config.god===false)&&(typeof HFC==='undefined'||!HFC.held||HFC.held(uid))))return;   /* the Castellan's hand (admin orders): a marked seat or bench only, while the hand is on and the database still holds its word */
      if(isW&&o.k!=='ping'&&o.k!=='say'&&o.k!=='god')return;   /* a watcher may point and speak, nothing more */
      C.stats.got++;stamp(o,uid,isW?String((C.watchers[uid]||{}).name||'Watcher').slice(0,14):null)}))}}
  function stamp(o,by,w){if(!C.inBattle||G.over||G.won)return;const q=Object.assign({},o);delete q.ts;delete q.w;q.at=SIM.tick+DELAY;q.by=by||C.uid;if(w)q.w=w;q.seq=C.seq++;Courier.set(path('log',pad(q.seq)),q).catch(()=>{});SIM.queue.push(q)}
  function sendOrder(o){if(!C.inBattle)return undefined;if(C.host){stamp(o,C.uid);return true}C.stats.sent++;Courier.push(path('inbox',C.uid),Object.assign({ts:Courier.now()},o)).catch(()=>{});return true}
  function onBeat(t){if(!C.inBattle)return;
    if(C.host){if(t%BEAT_EVERY===0)Courier.set(path('beat'),{t,seq:C.seq,spd:G.speed,at:Courier.now()}).catch(()=>{});if(t%ROLL_EVERY===0)writeRoll();if(t%AT_EVERY===0)Courier.update(path(),{at:Courier.now()}).catch(()=>{})}
    else{if(t%60===0){const n=SIM.hashes.length;if(n>=2&&SIM.hashes[n-2]===t)Courier.set(path('sync',C.uid),{t,h:SIM.hashes[n-1]}).catch(()=>{})}
      /* the host's last beat is run, yet this phone's battle has not ended (it had drifted in the last second): the host's final roll ends it */
      if(C.endBeat&&t>=C.endBeat&&!G.ended&&!C.endLoad&&C.inBattle){C.endLoad=true;loadRoll()}}}
  function writeRoll(){try{const p=ROLL.page();Courier.set(path('roll'),{t:p.tick,seq:C.seq,page:JSON.stringify(p),at:Courier.now()}).catch(()=>{});return p}catch(e){console.error(e);return null}}
  function check(uid,v){if(!C.inBattle)return;   /* after the end no roll is written: a page of an ended battle would leave whoever read it with no end */
    const hs=SIM.hashes;for(let i=hs.length-2;i>=0;i-=2){if(hs[i]===v.t){if(hs[i+1]!==v.h){C.stats.resync++;C.resyncs++;const p=writeRoll();if(p)Courier.set(path('resync',uid),{t:p.tick,seq:C.seq,n:C.resyncs,at:Courier.now()}).catch(()=>{});console.warn('camp: out of step at beat',v.t,'guest',uid)}return}if(hs[i]<v.t)return}}
  /* a guest: follows the beat, takes every order from the log, reads the roll when told */
  function guestStart(){C.endBeat=0;C.endLoad=false;sub(Courier.watch(path('beat'),b=>{if(!b||!C.inBattle)return;C.lastBeat=b.t;C.lastBeatAt=performance.now();SIM.cap=b.t;if(b.end)C.endBeat=b.t;if(b.spd&&G.speed!==b.spd&&!(typeof plCoop==='function'&&plCoop())){G.speed=b.spd;$('bSpeed').classList.toggle('on',G.speed>1)}}));
    sub(Courier.onChild(path('log'),(k,o)=>{if(!o||typeof o.k!=='string'||!C.inBattle)return;C.orders.push(o);if(o.at>=SIM.tick)SIM.queue.push(o);else console.warn('camp: late order',o)}));
    sub(Courier.watch(path('resync',C.uid),r=>{if(!r||!C.inBattle||r.n===C.lastResync)return;C.lastResync=r.n;loadRoll()}))}
  async function loadRoll(first){let roll=null;try{roll=await Courier.get(path('roll'))}catch(e){}if(!roll||!roll.page){if(first)SIM.queue=C.orders.filter(o=>o.at>=SIM.tick).map(o=>Object.assign({},o));return}try{const p=JSON.parse(roll.page);ROLL.restore(p);SIM.queue=C.orders.filter(o=>o.at>=SIM.tick).map(o=>Object.assign({},o));SIM.queueing=true;if(!first)C.stats.resync++;
      if(G.ended&&C.inBattle){UI.end(!!G.endWon);return}   /* the page is of a battle that had already ended: end here too */
      if(typeof spellsHud==='function')spellsHud();UI.onWave();UI.tick();console.warn('camp: back in step at beat',SIM.tick)}catch(e){console.error(e)}}
  /* the host is gone: a guest takes the lead from the last beat it saw. Nothing to carry over: it has the whole battle */
  async function takeLead(){if(C.host||!C.inBattle||C.watch)return false;const old=C.camp.host;let r;try{r=await Courier.transaction(path('host'),cur=>cur===old?C.uid:undefined)}catch(e){r={ok:false}}
    if(!r.ok){note('The host may still be there; try again in a moment');return false}
    stop();C.host=true;C.camp.host=C.uid;C.hostSince=Courier.now();SIM.cap=Infinity;C.lantern='off';C.lampPaused=false;C.goOn=false;C.lastSyncAt=C.startAt=performance.now();C.seq=C.orders.reduce((m,o)=>Math.max(m,(o.seq|0)+1),0);SIM.queue=C.orders.filter(o=>o.at>=SIM.tick).map(o=>Object.assign({},o));for(const k in inboxOn)delete inboxOn[k];listen();
    try{await Courier.update(path(),{host:C.uid,pause:0});await Courier.set(path('seats',C.uid),seatRec(0,true))}catch(e){}hostStart();$('bSpeed').hidden=false;curtain(false);if(G.paused){C.applyingPause=true;try{UI.pause(false)}finally{C.applyingPause=false}}
    UI.banner('You lead the camp now','The battle goes on');return true}
  /* this phone was the host, but somebody took the chair while it was away: it follows the new host's beat from the roll */
  function becomeGuest(camp){stop();C.host=false;C.camp=camp;SIM.cap=SIM.tick;C.lantern='off';C.lampPaused=false;C.goOn=false;C.lastBeatAt=C.startAt=performance.now();C.orders=[];for(const k in inboxOn)delete inboxOn[k];listen();
    if(C.inBattle){SIM.onOrder=sendOrder;SIM.onBeat=onBeat;guestStart();$('bSpeed').hidden=false;curtain(false);loadRoll(true);UI.banner('Someone else leads the camp now','You follow the beat')}else render()}
  /* ---------- the end, and leaving ---------- */
  function ended(){if(!C.inBattle)return;C.inBattle=false;C.began=false;curtain(false);netPanel(false);C.goOn=false;C.lampPaused=false;C.lantern='off';
    /* the end came inside a beat: the host says so with one more beat, so a guest runs that beat too and reaches the same end */
    if(C.host){writeRoll();Courier.set(path('beat'),{t:SIM.tick+1,seq:C.seq,spd:G.speed,end:1,at:Courier.now()}).catch(()=>{})}   /* the final roll (G.ended on it) ends a phone that had drifted */
    SIM.queueing=false;SIM.cap=Infinity;SIM.onOrder=null;SIM.onBeat=null;$('bSpeed').hidden=false;$('bRestart').hidden=false;lantern(false);
    if(C.host)Courier.update(path(),{state:'ended'}).catch(()=>{});else if(C.watch){C.endStars=0;C.endLegend=false;giveBack()}else{C.endStars=battleStars();C.endLegend=C.endStars>0&&G.diff===DIFFS[2];giveBack()}}
  async function leave(quiet){const wasOn=C.on;ended();stop();if(C.ownSave)giveBack();for(const c of C.dcs)try{c()}catch(e){}C.dcs=[];
    if(wasOn&&C.code){try{if(C.host){await Courier.remove(path())}else{await Courier.remove(path(C.watch?'watchers':'seats',C.uid))}}catch(e){}}
    try{Courier.remove('presence/'+C.uid).catch(()=>{})}catch(e){}forget();   /* a phone that leaves leaves nothing behind (its onDisconnect was cancelled above) */
    PL_NEXT=null;SIM.next=null;C.on=false;C.code=null;C.camp=null;C.seats={};C.host=false;C.watch=false;C.watchers={};C.roadsX=0;window.HF_WATCH=false;document.body.classList.remove('watching');if(typeof CHRON!=='undefined'&&CHRON.barHide)CHRON.barHide();C.began=false;C.view=null;C.armed=false;for(const k in inboxOn)delete inboxOn[k];handled.clear();hide();if(!quiet)note('You left the camp')}
  /* ---------- the panel ---------- */
  let panel=null,css=null;
  function el(){if(panel)return panel;panel=document.createElement('section');panel.className='screen dim';panel.id='sCamp';panel.hidden=true;panel.innerHTML='<div class="panel" id="campPanel"></div>';$('stage').appendChild(panel);
    css=document.createElement('style');css.textContent=`#campPanel{width:640px;text-align:left;max-height:680px;overflow:auto;touch-action:pan-y}#campPanel h2{font-size:46px;margin:0 0 10px}#campPanel .code{font-family:ui-monospace,Consolas,monospace;font-size:44px;letter-spacing:4px;color:#fff;background:#0f0c1c;border:2px dashed var(--brass);border-radius:12px;padding:4px 18px;display:inline-block}
#campPanel .sub{color:var(--mist);font-size:15px;margin:4px 0 12px}#campPanel .rows{display:grid;gap:10px}#campPanel input,#campPanel select{font:inherit;font-weight:700;font-size:19px;padding:8px 12px;border-radius:9px;border:2px solid #333a6c;background:#0f1227;color:var(--ivory);min-width:0;flex:1}#campPanel .srow .sl{flex:none;min-width:150px}
#campPanel .seats{display:grid;grid-template-columns:1fr 1fr;gap:10px}#campPanel .seat{border:2px solid #333a6c;border-radius:12px;padding:10px 12px;background:#12152b;display:grid;gap:4px;min-height:84px}#campPanel .seat.b{border-color:#3b8cff}#campPanel .seat.o{border-color:#ff9420}#campPanel .seat.empty{border-style:dashed;color:var(--mist);align-content:center;text-align:center}
#campPanel .seat b{font-size:20px}#campPanel .seat .rd{font-size:14px;color:#8fcf7a}#campPanel .seat .wt{font-size:14px;color:var(--mist)}#campPanel .btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px;align-items:center}#campPanel .err{color:#ff9b8c;font-weight:700}#campPanel .err small{display:block;color:var(--mist);font-weight:400}#campPanel .note{color:var(--mist);font-size:14.5px;line-height:1.35}
#lantern{position:absolute;right:300px;top:16px;width:30px;height:40px;border-radius:6px 6px 12px 12px;background:linear-gradient(#f5d77a,#e0a63a);border:2px solid #2b2130;box-shadow:0 0 14px 4px rgba(255,210,100,.55);z-index:3}#lantern.flick{animation:lflick 1s steps(2) infinite;box-shadow:0 0 8px 1px rgba(255,210,100,.3)}#lantern.dark{background:linear-gradient(#5a5a66,#3a3a44);box-shadow:none}@keyframes lflick{50%{opacity:.4}}
#lantern i{position:absolute;left:50%;top:100%;transform:translateX(-50%);white-space:nowrap;font:700 12px/1 inherit;color:var(--ivory);margin-top:3px;font-style:normal}
#curtain{position:absolute;inset:0;background:rgba(10,8,16,.55);display:grid;place-items:center;z-index:30}#curtain .cbox{background:#1d1a2e;border:3px solid var(--brass);border-radius:16px;padding:22px 34px;color:var(--ivory);text-align:center;display:grid;gap:8px;min-width:420px;justify-items:center}
#curtain .cbox b{font-size:30px;color:#e6c76e}#curtain .cbox span{font-size:18px}#curtain .cbox small{color:var(--mist);font-size:14px}#curtain .cbtns{display:flex;gap:10px;margin-top:6px}#curtain .lamp{width:26px;height:34px;border-radius:6px 6px 10px 10px;background:linear-gradient(#5a5a66,#3a3a44);border:2px solid #2b2130}
#netPanel{position:absolute;left:12px;top:70px;z-index:31;background:rgba(10,8,16,.85);border:2px solid var(--brass);border-radius:10px;padding:8px 12px;color:var(--ivory);font:600 13px/1.4 ui-monospace,Consolas,monospace;white-space:pre}
#rejoinBar{position:absolute;left:50%;top:124px;transform:translateX(-50%);z-index:4;display:flex;gap:10px;align-items:center;padding:8px 10px 8px 16px;border-radius:12px;background:rgba(18,14,32,.86);border:2px solid var(--brass);color:#f7edd3;font-weight:700;font-size:17px;white-space:nowrap}#rejoinBar .btn{min-width:0}#campPanel .seat .ld{font-size:13px;color:var(--mist);line-height:1.3}
#campPanel .hdr{display:flex;align-items:center;gap:12px;flex-wrap:wrap}#campPanel .hdr h2{margin:0}#campPanel .hdr .btn{min-width:0}
#campPanel .roads{display:flex;gap:10px;overflow-x:auto;padding:4px 2px 8px;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;margin:6px 0 2px}
#campPanel .rc{flex:none;width:160px;padding:4px 4px 6px;border:2px solid #333a6c;border-radius:12px;background:#0f1227;color:var(--ivory);font:inherit;text-align:left;display:grid;gap:3px;scroll-snap-align:start;cursor:pointer}
#campPanel .rc canvas{width:150px;height:84px;border-radius:8px;display:block;background:#0a0c18}#campPanel .rc b{font-size:15px;line-height:1.15;padding:0 2px}#campPanel .rc i{font-style:normal;font-size:12px;color:var(--mist);padding:0 2px}#campPanel .rc em{font-style:normal;font-size:11px;color:#8fd36a;padding:0 2px}
#campPanel .rc.sel{border-color:var(--brass);box-shadow:0 0 0 2px rgba(230,199,110,.35)}#campPanel .rc[disabled]{cursor:default}#campPanel .rc[disabled]:not(.sel){opacity:.5}
#campPanel .chips{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 8px}#campPanel .chip{font:inherit;font-weight:700;font-size:14px;padding:5px 12px;border-radius:16px;border:2px solid #333a6c;background:#0f1227;color:var(--mist);min-width:0;cursor:pointer}#campPanel .chip.on{border-color:var(--brass);color:#fff;background:#2a2238}#campPanel .chip[disabled]{cursor:default}#campPanel .chip[disabled]:not(.on){opacity:.5}
#campPanel .opts{display:grid;grid-template-columns:auto 1fr;gap:8px 12px;align-items:center;margin:0 0 10px}#campPanel .opts .sl{font-weight:700}#campPanel .opts small{color:var(--mist);margin-left:8px;font-size:13px}
#campPanel .seg{display:inline-flex;border:2px solid #333a6c;border-radius:10px;overflow:hidden;vertical-align:middle}#campPanel .seg button{font:inherit;font-weight:700;font-size:14px;padding:5px 12px;background:#0f1227;color:var(--mist);border:0;min-width:0;cursor:pointer}#campPanel .seg button.on{background:var(--brass);color:#1a1424}#campPanel .seg button[disabled]{cursor:default}
#campPanel .seat .top{display:flex;gap:10px;align-items:center}#campPanel .seat .por{width:54px;height:54px;border-radius:50%;border:2px solid #2b2130;background:#0a0c18;padding:0;overflow:hidden;flex:none;cursor:pointer}#campPanel .seat .por canvas{width:54px;height:54px;display:block}#campPanel .seat .por[disabled]{cursor:default}
#campPanel .seat .who{display:grid;gap:1px;min-width:0;flex:1}#campPanel .seat .who span{font-size:13px;color:var(--mist)}#campPanel .seat .who .ld{color:#e6c76e}
#campPanel .seat .gear{display:flex;gap:4px;align-items:center;flex-wrap:wrap}#campPanel .seat .gear canvas{width:28px;height:28px;border-radius:6px}#campPanel .seat .gear .sp{display:inline-flex;gap:4px;margin-left:6px}
#campPanel .seat .art{width:26px;height:26px;display:inline-grid;place-items:center;border-radius:50%;border:2px solid #2b2130;overflow:hidden;position:relative}#campPanel .seat .art svg{width:18px;height:18px}#campPanel .seat .art .cd{display:none}
#campPanel .seat .inv{display:flex;gap:8px;flex-wrap:wrap;font-size:12px;color:var(--mist)}#campPanel .wl{font-size:14px;color:var(--mist);margin-top:8px}`;document.head.appendChild(css);
    panel.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;const a=b.dataset.a;if(!a)return;SFX.unlock();SFX.click();act(a,b)});
    return panel}
  function hide(){if(panel)panel.hidden=true;if(G.mode==='play'&&G.paused&&!C.inBattle&&$('sPause').hidden)UI.pause(false)}
  function open(){el();if(G.mode==='play'&&!G.paused)UI.pause(true);C.err=null;C.errSub=null;if(!C.view)C.view='menu';panel.hidden=false;render()}
  const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const errHtml=()=>C.err?`<p class="err">${esc(C.err)}${C.errSub?`<small>${esc(C.errSub)}</small>`:''}</p>`:'';
  function render(){if(!panel||panel.hidden)return;const P=$('campPanel');
    if(C.view==='menu'){P.innerHTML=`<h2>Play together</h2><div class="sub"><span>Two phones, one road.</span> <span>${C.kind==='firebase'||carrier()==='firebase'?'Through the camp\'s own fire (Firebase).':'Tabs of this browser only (no Firebase key yet).'}</span></div>
      <div class="rows"><div class="srow"><span class="sl">Your name<small>shown to the people you play with</small></span><input id="campName" maxlength="14" value="${esc(name())}"></div>
      <div class="srow"><span class="sl">Host a camp<small>pick a road, get a code</small></span><button class="btn sm" data-a="host">Host</button></div>
      <div class="srow"><span class="sl">Join with a code<small>six digits</small></span><input id="campCode" inputmode="numeric" maxlength="7" placeholder="482 917" style="width:150px"><button class="btn sm" data-a="join">Join</button></div></div>
      ${errHtml()}<div class="btns"><button class="btn ghost sm" data-a="close">Close</button></div>`;return}
    if(C.view==='lobby'){const camp=C.camp||{},seats=Object.entries(C.seats).filter(([u,x])=>x&&!x.gone).sort((a,b)=>(a[1].seat|0)-(b[1].seat|0));const me=C.seats[C.uid]||{};const other=seats.find(([u])=>u!==camp.host);
      /* the roads either seat has opened, as cards; the chosen road's trials as chips; the host's two switches; the seats with their heroes and kits; the watchers */
      const roads=[];for(const o of stageOptions()){let r=roads.find(x=>String(x.li)===String(o.li));if(!r){r={li:o.li,trials:[],fresh:/new to you/.test(o.label)};roads.push(r)}r.trials.push(o)}
      if(!roads.some(r=>String(r.li)===String(camp.li)))roads.unshift({li:camp.li,trials:[{li:camp.li,ti:camp.ti|0}],fresh:true});
      const cur=roads.find(r=>String(r.li)===String(camp.li))||roads[0];
      const starsText=li=>{try{const st=starsOf(li),n=st.reduce((a,b)=>a+(b|0),0),m=(isSide(li)||camp.dead?1:4)*3;return `${n} of ${m} stars`}catch(e){return ''}};
      const trialName=(L,j)=>{const t=L&&L.trials&&L.trials[j];if(!j||!t)return 'Clear day';return t.name||(typeof ruleName==='function'&&t.vis?ruleName(t.vis,L.theme):'Trial '+(j+1))};
      const cards=roads.map(r=>{let L=null;try{L=LVL(r.li)}catch(e){}return `<button class="rc${String(r.li)===String(camp.li)?' sel':''}" data-a="stage" data-li="${esc(r.li)}" ${C.host?'':'disabled'}><canvas width="600" height="338" data-li="${esc(r.li)}"></canvas><b>${esc(L?LN(L):String(r.li))}</b><i>${starsText(r.li)}</i>${r.fresh?'<em>new to you</em>':''}</button>`}).join('');
      let L0=null;try{L0=LVL(cur.li)}catch(e){}
      const chips=cur.trials.length>1?`<div class="chips">${cur.trials.map(o=>`<button class="chip${(o.ti|0)===(camp.ti|0)?' on':''}" data-a="trial" data-ti="${o.ti|0}" ${C.host?'':'disabled'}>${esc(trialName(L0,o.ti|0))}</button>`).join('')}</div>`:'';
      const seg=(a,v,list)=>`<div class="seg">${list.map(([k,l])=>`<button data-a="${a}" data-v="${k}" class="${v===k?'on':''}" ${C.host?'':'disabled'}>${l}</button>`).join('')}</div>`;
      const seatHtml=(u,x,cls)=>{if(!x)return `<div class="seat empty"><span>Waiting for a friend…</span> <span>share the code</span></div>`;const sv=x.save||{},hk=x.hero&&HEROES[x.hero]?x.hero:'warden';let kit=sv.kit;kit=Array.isArray(kit)?kit:Object.values(kit||{});let favs=sv.favs;favs=Array.isArray(favs)?favs:Object.values(favs||{});const inv=sv.inv||{};
        return `<div class="seat ${cls}"><div class="top"><button class="por" data-a="hero" data-h="${hk}" ${u===C.uid?'':'disabled'} aria-label="${u===C.uid?'Change your hero':'Hero'}"></button><div class="who"><b>${esc(x.name)}${u===C.uid?' <small>(you)</small>':''}</b><span>${u===camp.host?'the host':'guest'}</span><span class="ld">${esc(HEROES[hk].name)}</span></div><span class="${x.ready?'rd':'wt'}">${x.ready?'Ready':'Not ready yet'}</span></div>
          <div class="gear"><span class="ki" data-kit="${esc(kit.filter(k=>TOWERS[k]).join(','))}"></span><span class="sp">${favs.filter(id=>typeof SPELL_BY!=='undefined'&&SPELL_BY[id]).map(id=>spellArt(id,'')).join('')}</span></div>
          ${GOODS.some(g=>inv[g.id]>0)?`<div class="inv">${GOODS.filter(g=>inv[g.id]>0).map(g=>`<span><span>${esc(g.name)}</span> <b translate="no">×${inv[g.id]|0}</b></span>`).join('')}</div>`:''}</div>`};
      const ws=Object.entries(C.watchers||{}).filter(([u,w])=>w&&!w.gone).map(([u,w])=>esc(w.name||'')).filter(Boolean);
      P.innerHTML=`<div class="hdr"><h2>Camp <span class="code">${C.code.slice(0,3)} ${C.code.slice(3)}</span></h2><button class="btn ghost sm" data-a="share">Share</button></div><div class="sub"><span translate="no">${SIM.version()}</span> · <span>${C.kind==='firebase'?'Firebase':'this browser'}</span> · <span>${camp.dead?'the dead world':'the living world'}</span>${C.watch?' · <span>you are watching</span>':''}</div>
      <div class="roads">${cards}</div>${chips}
      <div class="opts"><span class="sl">Zones</span><span>${seg('zones',camp.zones==='free'?'free':'split',[['split','Split'],['free','Free']])}<small>${camp.zones==='free'?'build anywhere':'a part of the road each'}</small></span>
      <span class="sl">Watchers</span><span>${seg('watch',camp.watch==='none'?'none':'open',[['open','Open'],['none','Nobody']])}<small>${camp.watch==='none'?'nobody may watch':'anyone with the code may watch, four at most'}</small></span></div>
      <div class="seats">${seatHtml(camp.host,C.seats[camp.host],'b')}${other?seatHtml(other[0],other[1],'o'):seatHtml(null,null,'o')}</div>
      ${ws.length?`<div class="wl"><span>Watching:</span> <span translate="no">${ws.join(', ')}</span></div>`:''}
      ${errHtml()}
      <div class="btns">${C.host?`<button class="btn" data-a="start" ${other&&other[1].ready?'':'disabled'}>Start the battle</button>`:C.watch?'':`<button class="btn" data-a="ready">${me.ready?'Not ready':'Ready'}</button>`}<button class="btn ghost" data-a="leave">Leave the camp</button></div>
      <p class="note">${C.host?'When your friend is ready, Start. Each of you brings your own hero, favors, kit and supplies; the sites are split between you, and you both keep the stars and gems.':C.watch?'You will see the battle as the players play it, and can point and speak. Nothing you tap changes it.':'When you are ready, tap Ready. The host starts the battle. Tap your portrait to change your hero.'}</p>`;
      /* the pictures: portraits and kits now, the road cards one a frame */
      for(const b of P.querySelectorAll('.por')){try{b.appendChild(heroPortrait(b.dataset.h,54))}catch(e){}}
      for(const k of P.querySelectorAll('.ki')){for(const t of (k.dataset.kit||'').split(',').filter(x=>TOWERS[x])){try{const c=towerIcon(t,1,28);c.title=typeof NM==='function'?NM(TOWERS[t],0):t;k.appendChild(c)}catch(e){}}}
      const cvs=[...P.querySelectorAll('.rc canvas')],rs=P.querySelector('.roads'),selc=P.querySelector('.rc.sel');
      if(rs){if(C.roadsX)rs.scrollLeft=C.roadsX;else if(selc)rs.scrollLeft=Math.max(0,selc.offsetLeft-(rs.clientWidth-selc.offsetWidth)/2);rs.onscroll=()=>{C.roadsX=rs.scrollLeft}}
      const drawOne=()=>{const c=cvs.shift();if(!c)return;if(c.isConnected){try{const li=/^\d+$/.test(c.dataset.li)?+c.dataset.li:c.dataset.li;UI.thumb(li,c)}catch(e){const x=c.getContext('2d');x.fillStyle='#0a0c18';x.fillRect(0,0,600,338)}}if(cvs.length)requestAnimationFrame(drawOne)};if(cvs.length)requestAnimationFrame(drawOne);return}}
  async function act(a,b){try{
    if(a==='close'){hide();return}
    if(a==='host'){const nm=$('campName');if(nm&&nm.value.trim())setName(nm.value.trim().slice(0,14));if(C.on)return;b.disabled=true;try{await host()}finally{b.disabled=false}return}
    if(a==='join'){const nm=$('campName');if(nm&&nm.value.trim())setName(nm.value.trim().slice(0,14));if(C.on)return;b.disabled=true;try{await join($('campCode').value)}finally{b.disabled=false}return}
    if(a==='ready'){const me=C.seats[C.uid]||{};await Courier.update(path('seats',C.uid),{ready:!me.ready,save:saveSubset(),hero:Save.data.hero||'warden'});return}
    if(a==='start'){b.disabled=true;await Courier.update(path(),{state:'battle',started:Courier.now(),seed:(_MR()*0x7fffffff)|0,save:saveSubset(),roster:rosterNow()});return}
    if(a==='leave'){await leave();return}
    if(a==='stage'){if(!C.host)return;const li=b.dataset.li;await Courier.update(path(),{li:/^\d+$/.test(li)?+li:li,ti:0});return}
    if(a==='trial'){if(!C.host)return;await Courier.update(path(),{ti:+b.dataset.ti});return}
    if(a==='zones'||a==='watch'){if(!C.host)return;await Courier.update(path(),{[a]:b.dataset.v});return}
    if(a==='share'){share();return}
    if(a==='hero'){if(C.watch||!C.on)return;const ks=HKEYS.filter(k=>heroOpen(k));if(!ks.length)return;const i=ks.indexOf(Save.data.hero);Save.data.hero=ks[(i+1)%ks.length];Save.store();await Courier.update(path('seats',C.uid),{hero:Save.data.hero,save:saveSubset()});return}
  }catch(e){C.err=String(e&&e.message||e);C.errSub=null;console.error(e);render()}}
  /* the host may set the road from a test or a bridge */
  function setStage(li,ti){if(!C.host||!C.on)return Promise.resolve(false);return Courier.update(path(),{li,ti:ti|0}).then(()=>true)}
  /* the code, handed to the phone's share sheet (the app's bridge), the browser's, or the clipboard */
  function share(){const code=C.code||'';const txt=LT('Join my Holdfast camp')+': '+code.slice(0,3)+' '+code.slice(3)+' ('+LT('Play together on the map, Join with a code')+')';
    try{if(window.HFApp&&typeof HFApp.share==='function'){HFApp.share(txt);return}}catch(e){}
    if(navigator.share){navigator.share({text:txt}).catch(()=>{});return}
    try{navigator.clipboard.writeText(code).then(()=>note('Code copied'),()=>note(code))}catch(e){note(code)}}
  /* ---------- the curtain: a lantern went dark ---------- */
  let curt=null,curtT=0,curtSince=0;
  function curtain(on){if(!curt){curt=document.createElement('div');curt.id='curtain';curt.hidden=true;$('hud').appendChild(curt);curt.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;SFX.unlock();SFX.click();
      if(b.dataset.a==='lead')takeLead();else if(b.dataset.a==='goon'){curtain(false);C.goOn=true;C.lampPaused=false;if(G.paused&&C.host){UI.pause(false)}}   /* the host chose to go on: the battle moves, whoever asked for the pause */
      else if(b.dataset.a==='leaveb'){curtain(false);leave();UI.go(UI.select)}})}
    if(!on){curt.hidden=true;C.curtainOn=false;clearInterval(curtT);return}if(C.curtainOn)return;C.curtainOn=true;curtSince=performance.now();
    const draw=()=>{const s=Math.round((performance.now()-curtSince)/1000);curt.innerHTML=`<div class="cbox"><div class="lamp dark"></div><b>${C.host?"Your friend's lantern went dark":"The host's lantern went dark"}</b><span>The battle waits · ${s} s</span><small><span>Camp ${C.code}</span> · <span>${C.host?'your friend can come back any time':'the host can come back any time'}</span></small>
      <div class="cbtns">${C.host?`<button class="btn ghost sm" data-a="goon">Go on without them</button>`:C.watch?'':`<button class="btn ghost sm" data-a="lead" ${s>=10?'':'disabled'}>${s>=10?'Take the lead':'Take the lead · in '+(10-s)+' s'}</button>`}<button class="btn ghost sm" data-a="leaveb">Leave</button></div></div>`};
    draw();curt.hidden=false;clearInterval(curtT);curtT=setInterval(draw,1000)}
  /* ---------- the lantern: your partner's connection ---------- */
  let lampEl=null,lampT=0;
  let netT=0,taps=[];function netPanel(on){let n=$('netPanel');if(!on){if(n)n.hidden=true;clearInterval(netT);return}if(!n){n=document.createElement('div');n.id='netPanel';n.setAttribute('translate','no');$('hud').appendChild(n)}n.hidden=false;clearInterval(netT);
    const draw=()=>{n.textContent=`${C.kind} · ${C.host?'host':'guest'} · camp ${C.code}\nbeat ${SIM.tick}  cap ${C.host?'-':SIM.cap}  behind ${C.host?'-':Math.max(0,SIM.cap-SIM.tick)}\nqueued ${SIM.queue.length}  log ${C.orders.length}  sent ${C.stats.sent}  got ${C.stats.got}\nresyncs ${C.stats.resync}  lantern ${C.lantern}  beat age ${C.host?'-':((performance.now()-C.lastBeatAt)/1000).toFixed(1)+' s'}`};draw();netT=setInterval(draw,500)}
  function lantern(on){if(!lampEl){lampEl=document.createElement('div');lampEl.id='lantern';lampEl.innerHTML='<i></i>';$('hud').appendChild(lampEl);lampEl.onclick=()=>{const t=performance.now();taps=taps.filter(x=>t-x<2500);taps.push(t);if(taps.length>=5){taps=[];const n=$('netPanel');netPanel(!n||n.hidden)}}}if(!on)netPanel(false);lampEl.hidden=!on;clearInterval(lampT);if(!on)return;
    lampT=setInterval(()=>{if(!C.inBattle){lampEl.hidden=true;clearInterval(lampT);return}let age;const other=Object.keys(C.seats).find(u=>u!==C.uid&&C.seats[u]&&!C.seats[u].gone);
      /* the host hears a guest once a second (its fingerprint); a guest hears the host five times a second (the beat). A pause the two agreed on is not silence */
      let f1=2,f2=6;if(C.host){f1=3;f2=8;const gone=Object.keys(C.seats).some(u=>u!==C.uid&&C.seats[u]&&C.seats[u].gone);age=other?(performance.now()-Math.max(C.lastSyncAt,C.startAt))/1000:gone?99:0;if(C.goOn||(G.paused&&!C.lampPaused&&!gone))age=0}
      else{age=(performance.now()-C.lastBeatAt)/1000;const pr=C.presence[C.camp&&C.camp.host];if(G.paused&&C.camp&&C.camp.pause&&!(pr&&pr.on===false))age=0}
      const st=age<f1?'steady':age<f2?'flick':'dark';if(st!==C.lantern){C.lantern=st;lampEl.className=st==='steady'?'':st;lampEl.firstChild.textContent=st==='steady'?'':st==='flick'?'…':(C.host?'Waiting for your friend':'Waiting for the host');
        if(st==='dark'){curtain(true);if(C.host&&!G.paused){C.lampPaused=true;C.applyingPause=true;try{UI.pause(true)}finally{C.applyingPause=false}}}
        else if(C.curtainOn){curtain(false);if(C.host&&C.lampPaused&&G.paused){C.lampPaused=false;C.applyingPause=true;try{UI.pause(false)}finally{C.applyingPause=false}}}}},250)}
  /* ---------- hooks into the game ---------- */
  queueMicrotask(()=>{
    const p0=UI.pause;UI.pause=function(on){if(C.inBattle&&!C.host&&!C.watch&&!C.applyingPause){Courier.push(path('ctl'),{k:'pause',on:!!on,at:Courier.now()}).catch(()=>{});return}const r=p0.apply(this,arguments);if(C.inBattle&&!on)C.lastSyncAt=C.lastBeatAt=performance.now();   /* silence during a pause is not a dark lantern */if(C.inBattle&&C.host&&!C.applyingPause)Courier.update(path(),{pause:on?1:0}).catch(()=>{});return r};
    const pl0=UI.play;UI.play=function(){G.ended=false;G.endWon=false;return pl0.apply(this,arguments)};
    const e0=UI.end;UI.end=function(won){G.ended=true;G.endWon=!!won;   /* on G, so a roll written after the end says so */
      if(C.inBattle&&!C.host&&C.ownSave&&won&&!G.sandbox&&G.li===LEVELS.length-1){Save.data.dead=C.ownSave.dead;Save.data.world=C.ownSave.world}   /* the Caldera's crossing is the guest's own */
      const r=e0.apply(this,arguments);if(C.inBattle)ended();return r};
    const r0=UI.replay;UI.replay=function(){if(C.on)leave(true);return r0.apply(this,arguments)};
    for(const id of['bEndA','bEndC','bQuit']){const q=$(id);if(q)q.addEventListener('click',()=>{if(C.on)leave(true)})}
    /* the Android back key: the panel closes (the lobby is left), the end screen leaves the camp */
    const hb=window.hfBack;if(typeof hb==='function')window.hfBack=function(){if(panel&&!panel.hidden){if(C.on&&!C.inBattle)leave();else hide();return'ok'}if(C.on&&G.mode==='play'&&!$('sEnd').hidden)leave(true);return hb.apply(this,arguments)};
    /* the door on the map */
    const bb=$('bBook');if(bb&&!$('bCamp')){const b=document.createElement('button');b.className='btn ghost sm';b.id='bCamp';b.textContent='Play together';b.onclick=()=>{SFX.unlock();SFX.click();open()};bb.insertAdjacentElement('afterend',b)}
    /* a camp remembered on this phone: offered again on the map */
    const sel=$('sSelect');function rejoinBar(){let bar=$('rejoinBar');const code=remembered();if(!code||C.on){if(bar)bar.hidden=true;return}if(!bar){bar=document.createElement('div');bar.id='rejoinBar';sel.appendChild(bar)}bar.hidden=false;
      bar.innerHTML=`<span>Your camp</span><b translate="no">${code.slice(0,3)} ${code.slice(3)}</b><button class="btn sm" data-a="rejoin">Rejoin</button><button class="btn ghost sm" data-a="forget">Forget</button>`;
      bar.onclick=ev=>{const b=ev.target.closest('button');if(!b)return;SFX.unlock();SFX.click();if(b.dataset.a==='forget'){forget();bar.hidden=true}else{bar.hidden=true;rejoin(code).then(ok=>{if(!ok)rejoinBar()},()=>rejoinBar())}}}
    if(sel)new MutationObserver(()=>{if(!sel.hidden)rejoinBar()}).observe(sel,{attributes:true,attributeFilter:['hidden']});C.rejoinBar=rejoinBar;});
  const ra=rollAutosave;rollAutosave=function(){if(C.inBattle)return false;return ra.apply(this,arguments)};
  if(typeof Lang!=='undefined'&&Lang.add)Lang.add(String.raw`
;; the camp (0503-camp.js). The engine translates sentence by sentence, so every sentence has its own pair
Play together
一起玩

Two phones, one road.
两部手机，一条路。

Through the camp's own fire (Firebase).
通过营地自己的篝火（Firebase）。

Tabs of this browser only (no Firebase key yet).
只限本浏览器的标签页（还没有 Firebase 密钥）。

Your name
你的名字

shown to the people you play with
只显示给和你一起玩的人

Host a camp
开一个营地

pick a road, get a code
选一条路，拿到代号

Host
开营

Join with a code
用代号加入

six digits
六位数字

Join
加入

Close
关闭

Camp
营地

Camp 482917
营地 482917

Road
路

Waiting for a friend…
等朋友加入……

share the code
把代号发给他

the host
主机

guest
客人

Ready
已就绪

Not ready yet
还没就绪

Not ready
取消就绪

Start the battle
开始战斗

Leave the camp
离开营地

(you)
（你）

the dead world
死亡世界

the living world
活着的世界

this browser
本浏览器

Firebase
Firebase

Warden 417
守卫 417

Warden
守卫

When your friend is ready, Start.
朋友就绪后点"开始"。

Each of you brings your own hero, favors, kit and supplies; the sites are split between you, and you both keep the stars and gems.
你们各自带自己的英雄、恩惠、装备和补给；地块在你们之间分开，星星和宝石两个人都能拿到。

Zones
分区

Split: a part of the road each
分开：每人一段路

Free: build anywhere
自由：随处可建

new to you
你还没打过

When you are ready, tap Ready.
准备好了就点"已就绪"。

The host starts the battle.
由主机开始战斗。

Six digits, please
请输入六位数字

No camp with that code
没有这个代号的营地

Your games differ. Update both, then try again
两边的游戏版本不同。两边都更新后再试

That battle has already begun
那场战斗已经开始了

That camp is in the dead world; cross over first
那个营地在死亡世界；先切换过去

That camp is in the living world; cross over first
那个营地在活着的世界；先切换过去

The camp is gone
营地已经解散

The camp could not be rejoined
无法重新加入营地

The host has left the battle
主机离开了战斗

You left the camp
你离开了营地

The camp marches
营地出发

Waiting for your friend
等待朋友

Waiting for the host
等待主机

The battle waits
战斗等待中

The battle waits · 14 s
战斗等待中 · 14 秒

Your friend's lantern went dark
朋友的灯笼暗了

The host's lantern went dark
主机的灯笼暗了

your friend can come back any time
朋友随时可以回来

the host can come back any time
主机随时可以回来

Go on without them
不等他们了

Take the lead
接过指挥

Take the lead · in 7 s
接过指挥 · 7 秒后

The host may still be there; try again in a moment
主机可能还在；过一会儿再试

Leave
离开

You lead the camp now
现在由你指挥营地

Someone else leads the camp now
现在由别人指挥营地

You follow the beat
你跟随节拍

The battle goes on
战斗继续

Back at the camp
回到营地

That camp is over
那个营地已经结束

Your camp
你的营地

Rejoin
重新加入

Forget
忘掉

Play together is closed for now
"一起玩"暂时关闭

Share
分享

Join my Holdfast camp
来我的 Holdfast 营地

Play together on the map, Join with a code
在地图上点"一起玩"，用代号加入

Code copied
代号已复制

Zones
分区

Split
分开

Free
自由

a part of the road each
每人一段路

build anywhere
随处可建

Watchers
观战

Open
开放

Nobody
不许

anyone with the code may watch, four at most
有代号的人都可以观战，最多四人

nobody may watch
不许观战

Watching:
观战中：

you are watching
你在观战

Clear day
晴天

Trial 2
试炼 2

3 of 12 stars
3/12 星

Change your hero
更换你的英雄

Hero
英雄

Tap your portrait to change your hero.
点你的头像可以更换英雄。

You will see the battle as the players play it, and can point and speak.
你会看到玩家打的这场战斗，可以指点和发言。

Nothing you tap changes it.
你点什么都不会改变它。

That camp is over
那个营地已经结束

That camp is full
那个营地满了

That camp has four watchers already
那个营地已经有四个观战者了

That camp's fire does not take watchers yet
那个营地的篝火还不接受观战者

You are watching
你在观战

The camp could not be watched
无法观战这个营地
`);
  return{C,open,hide,host,join,leave,connect,begin,rejoin,takeLead,curtain,stageOptions,remembered,setStage,share,get watch(){return C.watch},get on(){return C.on},get inBattle(){return C.inBattle},get host(){return C.host},get code(){return C.code},get stats(){return C.stats},writeRoll,loadRoll,name,setName}
})();
