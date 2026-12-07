/* ================= the maker's mark and the credits =================
   one mark, a small TK seal, used everywhere: under the first "Tap to begin" (#splBy), under the title (#bBy), the Credits panel (#sCred), the end
   credits after the first dawn (#roll, run by 05-ui.js inside the story's own loop) and a milestone where the King's Road leaves the map's west
   edge (masonStone, drawn by 0499-map.js). The name never covers a battle, and the site opens only from the Credits panel's button (openSite).
   The TK is Grenze Gotisch ExtraBold (the title's face) as outlines, centred on 0,0 in font units (1000 to the em), so it needs no web font and
   one path draws both the seal in the page and the carving on the map's canvas. */
const MAKER={name:'TanKKH',site:'https://tankkh.netlify.app/',host:'tankkh.netlify.app'};
const TK_D='M-282 -184Q-296 -184 -306 -165Q-314 -146 -320 -114Q-324 -82 -326 -41Q-328 0 -328 40Q-328 94 -317 133Q-306 172 -281 192Q-256 212 -218 212H-94V298Q-112 302 -138 307Q-164 312 -190 316Q-216 320 -235 322Q-254 324 -260 324Q-336 324 -388 290Q-440 258 -465 194Q-490 130 -490 40Q-490 2 -483 -36Q-476 -76 -462 -106Q-448 -124 -422 -144Q-396 -164 -366 -179Q-336 -194 -310 -196ZM-54 -298 -72 -204Q-92 -196 -118 -188Q-142 -180 -166 -174Q-188 -168 -206 -168Q-228 -168 -244 -174Q-262 -178 -278 -184Q-296 -188 -318 -188Q-324 -188 -335 -188Q-346 -186 -354 -184L-356 -190L-538 -210L-520 -324Q-448 -314 -384 -306Q-318 -296 -272 -290Q-224 -284 -204 -284Q-190 -284 -169 -288Q-148 -292 -122 -297Q-94 -302 -64 -310ZM-272 212V-238H-218V154Q-218 160 -226 176Q-232 192 -244 212ZM332 296Q320 264 304 222Q288 178 273 130Q258 80 242 34L266 -16L334 -222L288 -236V-294Q314 -298 348 -302Q384 -306 412 -309Q440 -312 448 -310Q458 -306 468 -296Q476 -286 483 -276Q490 -266 490 -258L376 -18Q388 12 401 46Q414 80 429 116Q444 150 458 180Q472 210 484 230L538 256L518 324Q492 324 462 324Q430 322 402 318Q374 314 355 308Q336 302 332 296ZM-24 -214 -76 -236V-294Q-58 -296 -32 -300Q-8 -302 18 -305Q42 -308 60 -308Q78 -310 84 -308Q96 -306 104 -296Q114 -286 120 -276Q128 -266 130 -260V230L200 250L168 310Q150 312 127 316Q104 318 82 321Q60 324 44 324Q28 326 22 324Q12 320 2 311Q-8 302 -14 292Q-20 282 -24 276ZM190 -296H224V194Q224 200 218 215Q210 230 200 250H170V-230Q170 -238 176 -256Q182 -274 190 -296ZM182 -38 324 -40V66L182 24Z';
let TK_P=null;const tkPath=()=>TK_P||(TK_P=new Path2D(TK_D));
/* the seal: brass ring, red wax, a stitched ring, TK. Its colours come from CSS (.seal .r .w .d .l), so the dead world can change them */
const SEAL=`<svg class="seal" viewBox="0 0 40 42" aria-hidden="true"><circle cx="20" cy="21.7" r="19.5" fill="#000" opacity=".4"/><circle class="r" cx="20" cy="20" r="18.5" stroke-width="2"/><circle class="w" cx="20" cy="20" r="14.6" stroke-width="1.2"/><circle class="d" cx="20" cy="20" r="12.4" fill="none" stroke-width=".5" stroke-dasharray="1 1.5"/><path class="l" transform="translate(20 20.6) scale(.01811)" d="${TK_D}" stroke-width="78" paint-order="stroke" stroke-linejoin="round"/></svg>`;
for(const e of document.querySelectorAll('.tkm'))e.innerHTML=SEAL;
/* who and what, for the panel and the end credits alike: [label, line, the line is a name that stays as it is] */
const CREDITS=[['Made by','TanKKH',1],['Art','Every picture in the game is drawn for it, in code. No art assets are used.'],
  ['Music & sound','Made with generative tools for this game, plus open-source and online public resources.'],['Fonts','Grenze Gotisch · Alegreya Sans',1]];
const CRED_NOTE='© 2026 TanKKH. All rights reserved. A non-commercial personal project, created for learning and research.';
/* the app hands the site to the phone's browser (HFApp.open, MainActivity); a browser opens a new tab */
function openSite(){try{if(window.HFApp&&HFApp.open){HFApp.open(MAKER.site);return}}catch(e){}window.open(MAKER.site,'_blank','noopener')}
function appVersion(){try{return window.HFApp&&HFApp.version?String(HFApp.version()||''):''}catch(e){return''}}
const Cred=(()=>{
  const mk=(tag,cls,txt,raw)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(raw)e.setAttribute('translate','no');return e};
  function rows(box){const dl=mk('dl');for(const [k,v,raw] of CREDITS){dl.appendChild(mk('dt','',k));dl.appendChild(mk('dd','',v,raw))}box.appendChild(dl)}
  /* the panel is made once; the language observer translates it like any other */
  function build(){const p=$('credPanel');if(p.dataset.made)return;p.dataset.made=1;rows($('credRows'));$('credNote').textContent=CRED_NOTE;
    const v=appVersion();$('credVer').textContent=v?'v'+v:''}
  function open(){SFX.unlock();SFX.click();if(G.mode==='play'&&!G.paused)UI.pause(true);build();$('bRoll').hidden=!Save.data.dawn||G.mode==='play';$('stoneNote').hidden=true;$('sCred').hidden=false}
  const shut=()=>{$('sCred').hidden=true};
  /* the end credits' column, made each time it rolls */
  function column(col){col.innerHTML='';const h=mk('h4','','Holdfast',1);col.appendChild(h);col.appendChild(mk('div','tg','The road ends at your walls.'));
    for(const [k,v,raw] of CREDITS){const b=mk('div','it');b.appendChild(mk('div','k',k));b.appendChild(mk('div','v'+(raw?'':' s'),v,raw));col.appendChild(b)}
    col.appendChild(mk('p','nt',CRED_NOTE));
    const e=mk('div','end');e.appendChild(mk('span','tkm'));e.firstChild.innerHTML=SEAL;e.appendChild(mk('p','','Thank you for holding the road.'));e.appendChild(mk('small','',MAKER.host,1));col.appendChild(e)}
  return{open,shut,column}})();
/* the milestone on the map: a roadside stone with the mark cut in; a gleam crosses the mark every 7 s. Tapping it shows #stoneNote (hooked in 0499-map.js) */
function masonStone(c,x,y,t,dead){const S=dead?{a:'#5a4a52',b:'#3a2e36',hi:'#7a6870',cut:'#170a0e',moss:'#3a4a2a'}:{a:'#bdb6a4',b:'#958e7c',hi:'#e6e0cf',cut:'#4a4438',moss:'#6f9a48'};
  c.save();c.translate(x,y);c.fillStyle='rgba(20,20,45,.28)';ell(c,2,1,17,5);c.fill();
  c.beginPath();c.moveTo(-12,0);c.lineTo(-13,-30);c.quadraticCurveTo(-12,-44,0,-45);c.quadraticCurveTo(12,-44,13,-30);c.lineTo(12,0);c.closePath();fs(c,S.a,OUT,2);
  c.beginPath();c.moveTo(4,-1);c.lineTo(5,-31);c.quadraticCurveTo(5,-41,0,-43.5);c.quadraticCurveTo(11,-42,12,-30);c.lineTo(11,-1);c.closePath();c.fillStyle=S.b;c.fill();
  c.strokeStyle=S.hi;c.lineWidth=1.6;c.globalAlpha=.7;c.beginPath();c.moveTo(-9.5,-4);c.lineTo(-10.5,-30);c.quadraticCurveTo(-10,-40,-3,-42);c.stroke();c.globalAlpha=1;
  /* the mark: cut in (dark), with a lit lower edge */
  const P=tkPath(),k=.0185;c.save();c.translate(.4,-26.4);c.scale(k,k);c.fillStyle=S.hi;c.globalAlpha=.55;c.fill(P);c.restore();
  c.save();c.translate(0,-27);c.scale(k,k);c.fillStyle=S.cut;c.fill(P);c.restore();
  const g=(t%7)/7;if(g<.16&&!REDUCED){const u=g/.16;c.save();c.translate(0,-27);c.scale(k,k);c.clip(P);c.setTransform(c.getTransform().scale(1/k,1/k));
    const gx=-16+u*32,gr=c.createLinearGradient(gx-6,-8,gx+6,8);gr.addColorStop(0,'rgba(255,240,190,0)');gr.addColorStop(.5,dead?'rgba(255,120,110,.95)':'rgba(255,240,190,.95)');gr.addColorStop(1,'rgba(255,240,190,0)');c.fillStyle=gr;c.fillRect(-14,-10,28,20);c.restore()}
  c.strokeStyle=S.cut;c.lineWidth=1.2;c.globalAlpha=.55;c.beginPath();c.moveTo(-7,-10);c.lineTo(7,-10);c.moveTo(-5,-6);c.lineTo(5,-6);c.stroke();c.globalAlpha=1;
  c.fillStyle=S.moss;for(const [mx,r] of[[-11,3.2],[-7,2.4],[9,2.8],[12,2]]){c.beginPath();c.arc(mx,-1,r,Math.PI,0);c.fill()}
  c.restore()}
/* the Chinese for all of the above */
Lang.add(String.raw`
;; ---------- the maker's mark and the credits ----------
A game by TanKKH
TanKKH

Credits
制作名单

Visit
访问

Made by
制作

Art
美术

Every picture in the game is drawn for it, in code. No art assets are used.
游戏里的每一幅画面都是专门为它用代码绘制的，没有使用任何美术素材。

Music & sound
音乐与音效

Made with generative tools for this game, plus open-source and online public resources.
使用生成式工具为本游戏制作，另有开源素材和网上公开资源。

Fonts
字体

© 2026 TanKKH. All rights reserved. A non-commercial personal project, created for learning and research.
© 2026 TanKKH。保留所有权利。非商业个人项目，仅用于学习与研究。

Thank you for holding the road.
感谢你守住了这条路。

Watch the end credits
观看片尾字幕

Skip the credits
跳过字幕

About Holdfast
关于 Holdfast

Credits, and where the music and sounds come from
制作名单，以及音乐和音效的来源

The mason's stone
石匠之石

Every road needs someone to lay the first stone.
每条路，都需要有人铺下第一块石头。
`);
