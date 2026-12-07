/* ================= the battle-start sound ================= */
/* the start fanfare plays once a battle is on screen (every UI.play except the title demo and the sandbox), after the fade in,
   so it is not lost under the fade and the music's start. SFX.start() is emptied so the tap does not play it too. */
SFX.start=()=>{};
setTimeout(()=>{const p0=UI.play;UI.play=function(){const r=p0.apply(this,arguments);   /* UI is defined last (05-ui.js) */
  if(!G.demo&&!G.sandbox){const li=G.li;setTimeout(()=>{if(G.mode==='play'&&!G.demo&&G.li===li)SFX.play('start')},450)}
  return r}},0);
