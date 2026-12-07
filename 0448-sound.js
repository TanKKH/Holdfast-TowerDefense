/* ================= sound effects from recordings ================= */
/* Recordings embedded by build-sfx.cjs as SFX_FILES (0447-sfxdata.js) so the game stays one page, hooked into SFX with the synthesized sounds kept as
   the fallback. A name ending in _1, _2... is one of a set and a random one plays.
   SND decodes them after the first tap (when SFX makes its audio context: a browser needs a tap; the app makes it at launch) and plays them through
   SFX's master gain, so the Sound effects volume covers both. Every play: a pitch a few percent off (spread), at most max copies of one sound at once,
   not again within gap ms, panned a little by where it happens on screen. In the hollowed world battle sounds play 15% slower and deeper.
   Until a sound is decoded, or if this browser cannot decode it (Ogg Vorbis), the synthesized sound plays instead.
   Calls: SFX.shot(tower, x), SFX.ehit(e), SFX.edie(e) (death cry by kind), SFX.hatk/hhurt/hdie(hero), SFX.tdie(soldier), SFX.thit(tower), SFX.boss(e),
   SFX.wave(), SFX.start(); SFX.play(name, x, {rate, vol}) for anything else. */
const SND=(()=>{
  /* name: [volume, pitch spread, most at once, least ms between starts, interface sound (not slowed in the hollowed world)] */
  const CFG={ui_click:[.5,.04,2,30,1],ui_deny:[.55,.03,1,100,1],coin:[.45,.06,3,50,1],sell:[.55,.04,1,120,1],build:[.75,.06,2,60,1],upgrade:[.5,0,1,120,1],tap:[.3,.08,2,60],
    start:[.7,0,1,800,1],wave:[.62,0,1,900],boss:[.85,.03,1,700],win:[.75,0,1,1500,1],lose:[.75,0,1,1500,1],leak:[.6,.02,2,150],
    shot_roost:[.4,.08,4,45],shot_gallery:[.4,.08,3,60],shot_hide:[.5,.05,2,100],shot_kiln:[.6,.07,3,80],shot_font:[.45,.06,2,100],shot_well:[.32,.08,3,70],shot_spire:[.38,.06,2,90],
    shot_obelisk:[.16,.03,1,320],shot_bastion:[.36,.08,3,60],shot_flail:[.5,.06,2,100],shot_crusher:[.7,.05,2,100],shot_loom:[.3,.06,2,120],shot_potion:[.32,.08,2,80],shot_drum:[.55,.03,2,150],
    boom:[.5,.08,4,70],crumble:[.75,.04,2,150],tower_fall:[.5,.05,2,150],stomp:[.65,.06,2,100],glass:[.42,.08,3,60],freeze:[.4,.05,2,150],star:[.55,.04,2,80],meteor:[.65,.04,2,80],oath:[.55,0,1,200],heal:[.3,.05,1,600],
    fire:[.42,.06,2,100],whoosh:[.42,.08,2,80],thit:[.28,.1,3,60],ehit:[.17,.12,3,75],
    die_goblin:[.4,.08,4,40],die_brute:[.45,.07,3,60],die_man:[.4,.06,3,60],die_bat:[.35,.1,3,50],die_shade:[.4,.06,3,60],die_beast:[.42,.07,3,60],die_troll:[.5,.05,2,80],
    die_wood:[.5,.07,2,60],die_drake:[.5,.05,2,100],die_bug:[.4,.08,3,60],die_boss:[.85,.02,1,500],
    hatk_sword:[.36,.08,2,60],hatk_hammer:[.4,.06,2,80],hatk_fire:[.38,.06,2,100],hvoice_aveline:[.42,.03,1,1600],hvoice_maeve:[.42,.03,1,1600],
    hhurt_aveline:[.45,.04,1,2800],hhurt_maeve:[.45,.04,1,2800],hhurt_man:[.45,.04,1,2800],hdie_aveline:[.6,0,1,1500],hdie_maeve:[.6,0,1,1500],hdie_man:[.6,0,1,1500],
    groan:[.45,.08,2,250],squelch:[.45,.1,3,60],splat:[.55,.06,2,90],scream:[.5,.04,1,400],rise:[.45,.08,2,150],door:[.55,.03,1,200],thunder:[.7,.03,1,500],toll:[.6,0,1,500]};
  const DEF=[.4,.06,3,60];
  const sets={},bufs={},bad={},act={},last={};let queued=false,ac=null;
  for(const k in SFX_FILES){const m=k.match(/^(.*)_(\d+)$/),g=m?m[1]:k;(sets[g]||(sets[g]=[])).push(k)}
  /* decode one file after another, the common ones first, so the first tap does not stall */
  const FIRST=['ui_click','ui_deny','coin','build','upgrade','shot_roost','shot_kiln','shot_bastion','shot_well','ehit','thit','die_goblin','boom','wave','start'];
  function load(a){if(queued||!a||typeof SFX_FILES==='undefined')return;queued=true;ac=a;const order=FIRST.filter(g=>sets[g]).concat(Object.keys(sets).filter(g=>!FIRST.includes(g)));
    const keys=[];for(const g of order)keys.push(...sets[g]);let i=0;
    const next=()=>{if(i>=keys.length)return;const k=keys[i++];let ab;try{const s=atob(SFX_FILES[k]),u=new Uint8Array(s.length);for(let j=0;j<s.length;j++)u[j]=s.charCodeAt(j);ab=u.buffer}catch(e){bad[k]=1;next();return}
      let done=false;const fin=b=>{if(done)return;done=true;if(b)bufs[k]=b;else bad[k]=1;setTimeout(next,0)};
      try{const p=ac.decodeAudioData(ab,fin,()=>fin(null));if(p&&p.catch)p.catch(()=>fin(null))}catch(e){fin(null)}};
    next()}
  function ready(g){const s=sets[g];return !!s&&s.some(k=>bufs[k])}
  /* true when the sound was played or deliberately left out (muted, too many, too soon); false: no recording, so the caller plays the synthesized sound */
  function play(g,x,o){const a=SFX.ac;if(!a||a.state!=='running'||!ready(g))return false;if(SFX.muted)return true;o=o||{};
    const c=CFG[g]||DEF,now=performance.now();if((act[g]|0)>=c[2]||now-(last[g]||-1e9)<c[3])return true;
    const s=sets[g].filter(k=>bufs[k]),k=s[(Math.random()*s.length)|0],src=a.createBufferSource(),gn=a.createGain();src.buffer=bufs[k];
    src.playbackRate.value=Math.max(.3,(o.rate||1)*(1+(Math.random()*2-1)*c[1])*(DEAD&&!c[4]?.85:1));gn.gain.value=c[0]*(o.vol==null?1:o.vol)*(typeof SFX_VOL!=='undefined'&&SFX_VOL[g]||1);src.connect(gn);
    let out=gn;if(x!=null&&a.createStereoPanner&&typeof CAM!=='undefined'){const p=a.createStereoPanner(),sx=(x-CAM.x)*CAM.z/VW;p.pan.value=clamp(sx*2-1,-1,1)*.55;gn.connect(p);out=p}
    out.connect(SFX.master);act[g]=(act[g]|0)+1;last[g]=now;src.onended=()=>{act[g]=Math.max(0,(act[g]|0)-1);try{out.disconnect()}catch(e){}};src.start();return true}
  /* the decoded sound itself, for a part that plays it its own way (the Hex tower's held beam loops it, 0505zh-hexloop.js) */
  const buf=g=>{const s=sets[g]&&sets[g].filter(k=>bufs[k]);return s&&s.length?bufs[s[0]]:null};
  return{load,play,ready,buf,sets,get loaded(){return Object.keys(bufs).length},get failed(){return Object.keys(bad).length}};
})();
/* the synthesized sounds stay as the fallback: each SFX call plays its recording when there is one */
{const FB={};for(const k in SFX)if(typeof SFX[k]==='function')FB[k]=SFX[k];SFX.fb=FB;
  const unlock=SFX.unlock;SFX.unlock=()=>{const a=unlock();if(a)SND.load(a);return a};
  /* the first tap or key anywhere on the page starts the sound (browsers allow audio only after one); the buttons also unlock it */
  const first=()=>{const a=SFX.unlock();if(a&&a.state==='running'){removeEventListener('pointerdown',first,true);removeEventListener('keydown',first,true);removeEventListener('touchend',first,true)}};
  addEventListener('pointerdown',first,true);addEventListener('keydown',first,true);addEventListener('touchend',first,true);
  const WRAP={click:'ui_click',deny:'ui_deny',coin:'coin',build:'build',upgrade:'upgrade',tap:'tap',arrow:'shot_roost',thump:['shot_kiln',{rate:.85}],boom:'boom',zap:'shot_well',
    clang:'shot_bastion',hit:'thit',die:'die_goblin',horn:'wave',groan:'groan',squelch:'squelch',splat:'splat',scream:'scream',toll:'toll',rise:'rise',door:'door',
    hum:'shot_obelisk',thunder:'thunder',crumble:'crumble',heal:'heal',shatter:'glass',leak:'leak',meteor:'meteor',star:'star',freeze:'freeze',oath:'oath',win:'win',lose:'lose'};
  for(const k in WRAP){const w=WRAP[k],g=Array.isArray(w)?w[0]:w,o=Array.isArray(w)?w[1]:null,f=FB[k];if(!f)continue;SFX[k]=function(){if(!SND.play(g,null,o))return f.apply(this,arguments)}}
  const P=(g,x,o,fb)=>{if(!SND.play(g,x,o)&&fb)fb()};
  SFX.play=(g,x,o)=>SND.play(g,x,o);
  SFX.whoosh=()=>P('whoosh',null,null,FB.arrow);
  /* a tower fires: its own sound, from where it stands */
  const SHOT={roost:['shot_roost',null,'arrow'],gallery:['shot_gallery',null,'arrow'],hide:['shot_hide',null,'arrow'],ballista:['shot_hide',{rate:.78,vol:1.15},'thump'],kiln:['shot_kiln',{rate:.8},'thump'],
    font:['shot_font',null,'thump'],well:['shot_well',null,'zap'],spire:['shot_spire',null,'freeze'],obelisk:['shot_obelisk',null,'hum'],bastion:['shot_bastion',null,'clang'],stake:['shot_bastion',{rate:1.1},'clang'],
    flail:['shot_flail',null,'thump'],crusher:['shot_crusher',{rate:.82},'boom'],loom:['shot_loom',null,'zap'],potion:['shot_potion',null,'arrow'],drum:['shot_drum',{rate:.7},'thump'],lantern:['heal',{rate:.6,vol:.35},null],stomp:['stomp',{rate:.8},'boom']};
  SFX.shot=(type,x)=>{const s=SHOT[type];if(s)P(s[0],x,s[1],FB[s[2]])};
  /* the horde: struck, and dying (a cry by kind, deeper for the big ones) */
  const VOICE={gnaw:'die_goblin',skirm:'die_goblin',torch:'die_goblin',sapper:'die_goblin',brute:'die_brute',rune:'die_brute',shield:'die_man',bat:'die_bat',shaman:'die_shade',
    warg:'die_beast',troll:'die_troll',siege:'die_wood',drake:'die_drake',mole:'die_bug',scarab:'die_boss'};
  const voiceOf=e=>{const D=e.def;return D.boss||D.king?'die_boss':VOICE[e.type]||(D.fly?'die_bat':D.hp>300?'die_brute':'die_goblin')};
  SFX.ehit=e=>{if(e&&!e.dead)SND.play('ehit',e.x,{rate:e.def.boss?.7:e.def.hp>300?.85:1.05})};
  SFX.edie=e=>{const D=e.def,v=voiceOf(e),r=v==='die_boss'?({giant:.8,croak:.9,scarab:1.15,tusk:1}[e.type]||.95):v==='die_goblin'?(e.type==='gnaw'?1.15:1):1;P(v,e.x,{rate:r},FB.die)};
  /* the heroes: Aveline and Maeve have their own voices, Hob and Corin share the men's voice (Hob lower) */
  const who=h=>h.kind==='warden'?'aveline':h.kind==='witch'?'maeve':'man';
  SFX.hatk=h=>{const k=h.kind;if(k==='warden'){P('hatk_sword',h.x,null,FB.clang);if(Math.random()<.3)SND.play('hvoice_aveline',h.x)}
    else if(k==='witch'){P('hatk_fire',h.x,null,FB.zap);if(Math.random()<.3)SND.play('hvoice_maeve',h.x)}
    else if(k==='hunter')P('shot_roost',h.x,{rate:.92},FB.arrow);else P('hatk_hammer',h.x,null,FB.clang)};
  /* a hero struck: a blow every time, a cry now and then (not more than one in about three seconds) */
  SFX.hhurt=h=>{if(!SND.play('thit',h.x,{vol:.7,rate:1.3}))FB.hit();if(Math.random()<.45)SND.play('hhurt_'+who(h),h.x,{rate:h.kind==='mason'?.85:1})};
  SFX.hdie=h=>{const w=who(h);P('hdie_'+w,h.x,{rate:h.kind==='mason'?.88:1},FB.crumble);SND.play('stomp',h.x,{vol:.6})};
  SFX.tdie=u=>{P(u.kind==='hound'?'die_beast':'die_man',u.x,{rate:u.kind==='hound'?1.3:1.1},FB.hit)};
  SFX.thit=t=>P('thit',t?t.x:null,null,FB.hit);
  SFX.boss=e=>P('boss',e.x,{rate:{giant:.8,croak:.9,scarab:1.1,tusk:1}[e.type]||.92},FB.horn);
  SFX.wave=()=>P('wave',null,null,FB.horn);
  SFX.start=()=>SND.play('start')}
