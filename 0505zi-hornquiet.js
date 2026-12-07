/* ================= the horn, kept down behind the menu ================= */
/* the 'wave' sound (wave sent, SFX.horn, the mason's horn) in the title battle (G.demo) and the benchmark (Bench.on): at most once in 40 s, at 60%.
   Every caller goes through SND.play, so the limit sits there. */
{let last=-1e9;const p0=SND.play;
  SND.play=function(g,x,o){
    if(g==='wave'&&(G.demo||typeof Bench!=='undefined'&&Bench.on)){const now=performance.now();if(now-last<40000)return true;   /* true: left out on purpose, no fallback */
      last=now;o=Object.assign({},o,{vol:(o&&o.vol!=null?o.vol:1)*.6})}
    return p0.call(this,g,x,o)}}
