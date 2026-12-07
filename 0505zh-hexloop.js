/* ================= the Hex tower's beam, a held sound ================= */
/* shot_loom is a seamless loop. While a Hex tower's beam holds an enemy, that tower's loop plays, panned to where it stands, from a random offset so
   towers do not play in step; it fades out when the beam lets go, the tick stops (pause, battle over), the page is hidden or sound is muted.
   At most three at once, each quieter when several play. Sound only: it reads the towers and writes nothing the sim keeps. */
{const HL={on:new Map(),seen:new Map(),MAX:3,VOL:.24,STALE:250};
  /* a beam is held this tick: the same test the beam's drawing uses (043-twins.js, 0496-gfx.js), stamped in real time */
  const t0=TWIN_TICK.loom;
  TWIN_TICK.loom=function(t){const r=t0.apply(this,arguments),q=t.q;if(q&&q.beamT>0&&q.tgt&&!q.tgt.dead&&!t.dead&&!TS(t,'fly'))HL.seen.set(t,performance.now());return r};
  const s0=SFX.shot;SFX.shot=function(type){if(type==='loom'&&SND.ready('shot_loom'))return;return s0.apply(this,arguments)};
  const panOf=t=>typeof CAM!=='undefined'?clamp(((t.x-CAM.x)*CAM.z/VW)*2-1,-1,1)*.55:0;
  function start(t){const a=SFX.ac,b=SND.buf('shot_loom');if(!a||a.state!=='running'||!b)return;
    const src=a.createBufferSource(),g=a.createGain();src.buffer=b;src.loop=true;src.playbackRate.value=(1+(Math.random()*2-1)*.04)*(DEAD?.85:1);g.gain.value=0;src.connect(g);
    let p=null,out=g;if(a.createStereoPanner){p=a.createStereoPanner();p.pan.value=panOf(t);g.connect(p);out=p}
    out.connect(SFX.master);src.start(0,Math.random()*b.duration);HL.on.set(t,{src,g,p,out})}
  function stop(t){const h=HL.on.get(t);if(!h)return;HL.on.delete(t);const a=SFX.ac,now=a?a.currentTime:0;
    try{h.g.gain.cancelScheduledValues(now);h.g.gain.setTargetAtTime(0,now,.06);h.src.stop(now+.45)}catch(e){}
    h.src.onended=()=>{try{h.out.disconnect()}catch(e){}}}
  function stopAll(){for(const t of [...HL.on.keys()])stop(t)}
  setInterval(()=>{const now=performance.now(),a=SFX.ac;
    for(const [t,at] of HL.seen)if(now-at>HL.STALE||t.dead)HL.seen.delete(t);
    if(!a||a.state!=='running'||SFX.muted||document.hidden){stopAll();return}
    for(const t of [...HL.on.keys()])if(!HL.seen.has(t))stop(t);
    for(const t of HL.seen.keys()){if(HL.on.size>=HL.MAX)break;if(!HL.on.has(t))start(t)}
    const n=HL.on.size,v=HL.VOL*(typeof SFX_VOL!=='undefined'&&SFX_VOL.shot_loom||1)/Math.sqrt(Math.max(1,n)),at=a.currentTime;
    for(const [t,h] of HL.on){h.g.gain.setTargetAtTime(v,at,.08);if(h.p)h.p.pan.setTargetAtTime(panOf(t),at,.1)}},100);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAll()});
  window.HEXLOOP=HL}
