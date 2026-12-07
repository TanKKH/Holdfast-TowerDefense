/* ================= map buttons, Quartermaster tiles and room backdrops =================
   the War Room's look and the road sheet's row are in 0505u-warroom.js; here:
   map buttons: each becomes a round icon button with a small label (MAP_ICO), placed by MAP_SLOT: the three rooms big at the bottom right
     (#mapDock); Play together, Chronicles, Sandbox and Test in a drawer at the left edge (#mapSideT, opened by the #mapFan tab, shut by any
     other tap and whenever the map opens); Title a gold back arrow before the map's name; Settings and Full screen small at the top right.
     Parts add buttons later, so a MutationObserver on the bar applies this again.
   Quartermaster: each favor is a square tile with a glyph (FAV_GLYPH) in its banner's colour and its Merit price until bought; applied again by
     an observer, since the tree redraws itself.
   backdrop: the War Room and the Quartermaster show a small blurred snapshot of the map canvas (polishBackdrop) */

const MAP_SVG=s=>`<svg viewBox="0 0 24 24" aria-hidden="true">${s}</svg>`;
const MAP_INK='#2b2130';
const MAP_ICO={
  bWar:MAP_SVG(`<path d="M4 3l10 10M3 6l2-1 1-2M20 3L10 13M21 6l-2-1-1-2" stroke="#e8ecff" stroke-width="2.4" stroke-linecap="round" fill="none"/><path d="M4 3l10 10M20 3L10 13" stroke="${MAP_INK}" stroke-width="4.4" stroke-linecap="round" fill="none" opacity=".35"/><path d="M7 11h10v4c0 4-3 6-5 7-2-1-5-3-5-7z" fill="#2f62ad" stroke="${MAP_INK}" stroke-width="1.5" stroke-linejoin="round"/><path d="M12 13.5l.9 1.9 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3z" fill="#ffd24d"/>`),
  bShop:MAP_SVG(`<path d="M6 2v20" stroke="#e8d0a0" stroke-width="2.2" stroke-linecap="round"/><path d="M6.5 3H19l-2.5 4.5L19 12H6.5z" fill="#c23b36" stroke="${MAP_INK}" stroke-width="1.5" stroke-linejoin="round"/><circle cx="12" cy="7.5" r="2.4" fill="#ffd24d" stroke="${MAP_INK}" stroke-width="1"/>`),
  bBook:MAP_SVG(`<path d="M2.5 5c3-1.4 6-1.4 9.5.6V21c-3.5-2-6.5-2-9.5-.6z" fill="#e8dcc0" stroke="${MAP_INK}" stroke-width="1.5" stroke-linejoin="round"/><path d="M21.5 5c-3-1.4-6-1.4-9.5.6V21c3.5-2 6.5-2 9.5-.6z" fill="#f6eedb" stroke="${MAP_INK}" stroke-width="1.5" stroke-linejoin="round"/><path d="M5 9c1.6-.5 3.2-.4 4.8.3M5 12c1.6-.5 3.2-.4 4.8.3M14.2 9.3c1.6-.7 3.2-.8 4.8-.3" stroke="#9a8a6a" stroke-width="1.1" fill="none"/>`),
  bCamp:MAP_SVG(`<circle cx="8" cy="8" r="3.6" fill="#f2c9a0" stroke="${MAP_INK}" stroke-width="1.4"/><path d="M2 21c0-4.5 2.7-7 6-7s6 2.5 6 7z" fill="#2f62ad" stroke="${MAP_INK}" stroke-width="1.4" stroke-linejoin="round"/><circle cx="16.5" cy="8.5" r="3.4" fill="#f2c9a0" stroke="${MAP_INK}" stroke-width="1.4"/><path d="M11 21c0-4.2 2.5-6.5 5.5-6.5S22 16.8 22 21z" fill="#c23b36" stroke="${MAP_INK}" stroke-width="1.4" stroke-linejoin="round"/>`),
  bChron:MAP_SVG(`<path d="M6 4h12v15a2 2 0 01-2 2H5a2 2 0 002-2z" fill="#f0e2bf" stroke="${MAP_INK}" stroke-width="1.5" stroke-linejoin="round"/><path d="M4 4a2 2 0 014 0v3H4z" fill="#d9c69a" stroke="${MAP_INK}" stroke-width="1.5" stroke-linejoin="round"/><path d="M10 9h6M10 12h6M10 15h4" stroke="#8a7a5a" stroke-width="1.4" stroke-linecap="round"/>`),
  bSand:MAP_SVG(`<path d="M5 10h14l-2 11H7z" fill="#ffd24d" stroke="${MAP_INK}" stroke-width="1.5" stroke-linejoin="round"/><path d="M8 10a4 4 0 018 0" fill="none" stroke="${MAP_INK}" stroke-width="1.5"/><path d="M15 3l4 4-2 1-3-3z" fill="#c9cfe0" stroke="${MAP_INK}" stroke-width="1.2"/><path d="M14 5l-4 6" stroke="#8a5a2a" stroke-width="1.8" stroke-linecap="round"/>`),
  bTest:MAP_SVG(`<path d="M14.5 3.5a5 5 0 00-5.6 6.6L3 16l2 2 2 2 5.9-5.9a5 5 0 006.6-5.6l-3 3-3-.6-.6-3z" fill="#c9cfe0" stroke="${MAP_INK}" stroke-width="1.5" stroke-linejoin="round"/>`),
  bBack:MAP_SVG(`<path d="M4 21V9l8-6 8 6v12z" fill="#e8ecff" stroke="${MAP_INK}" stroke-width="1.5" stroke-linejoin="round"/><path d="M10 21v-6h4v6z" fill="#5a3a10" stroke="${MAP_INK}" stroke-width="1.2"/><path d="M4 9l8-6 8 6" fill="none" stroke="#c23b36" stroke-width="2.4" stroke-linejoin="round"/>`)
};
const MAP_BTNS=['bWar','bShop','bBook','bCamp','bChron','bSand','bTest','bBack'];
/* the English words (the language table puts them into Chinese); a button's own text may already be Chinese when it is turned */
const MAP_LBL={bWar:'War Room',bShop:'Quartermaster',bBook:'Almanac',bCamp:'Play together',bChron:'Chronicles',bSand:'Sandbox',bTest:'Test',bBack:'Title'};
/* where each button lives: the three rooms big at the bottom right (War Room in the corner), the rest in the left drawer; Title (bBack) goes
   before the map's name, and Settings and Full screen stay small at the top right */
const MAP_SLOT={bWar:'mapDock',bShop:'mapDock',bBook:'mapDock',bCamp:'mapSideT',bChron:'mapSideT',bSand:'mapSideT',bTest:'mapSideT'};
const MAP_ORDER={mapDock:['bBook','bShop','bWar'],mapSideT:['bCamp','bChron','bSand','bTest']};
const MAP_BIG=new Set(['bWar','bShop','bBook']);
const MAP_CHEV='<svg class="fc" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="#ffe08a" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
/* one button: its picture in a brass ring, its own words under it (the words stay in the DOM, so the language table translates them) */
function mapIcon(b,svg,label){if(!b||b.classList.contains('mib'))return;const keep=b.hidden;b.className='mib'+(b.classList.contains('bSet')?' bSet':'')+(b.classList.contains('bFull')?' bFull':'');
  b.removeAttribute('style');b.innerHTML=`<span class="mi">${svg}</span><span class="ml"></span>`;b.querySelector('.ml').textContent=label;b.title=label;b.hidden=keep}
/* a group on the map (made once; parts that add a door later put it beside an old one, so each group is watched and the door moved on) */
function mapBox(id){let d=$(id);if(d)return d;const sec=$('sSelect');if(!sec)return null;d=document.createElement('div');d.id=id;
  if(id==='mapSideT'){d.className='fanT';mapBox('mapSide').appendChild(d);d.addEventListener('click',()=>setTimeout(()=>mapFan(false),0))}
  else{d.className='mapBox';sec.appendChild(d)}
  if(id==='mapSide'){const h=document.createElement('button');h.id='mapFan';h.className='fanH';h.innerHTML=`<span class="mi">${MAP_ICO.bCamp}</span>${MAP_CHEV}`;
    h.title='Play together and more';h.setAttribute('aria-label','Play together and more');h.onclick=()=>{SFX.unlock();SFX.click();mapFan()};d.appendChild(h)}
  new MutationObserver(mapIcons).observe(d,{childList:true});return d}
/* the drawer at the left edge: open, shut, or turned over */
function mapFan(open){const w=$('mapSide');if(w)w.classList.toggle('open',open==null?!w.classList.contains('open'):!!open)}
function mapIcons(){const bar=document.querySelector('#sSelect .mapTop');if(!bar)return;
  for(const id of MAP_BTNS){const b=$(id);if(!b)continue;
    if(!b.classList.contains('mib')){const was=b.classList.contains('dot');mapIcon(b,id==='bBack'&&typeof WR_ICO!=='undefined'?WR_ICO.back:MAP_ICO[id],MAP_LBL[id]);if(was)b.classList.add('dot')}
    if(id==='bBack'){b.classList.add('home');if(bar.firstElementChild!==b)bar.prepend(b);continue}
    const box=mapBox(MAP_SLOT[id]);b.classList.toggle('big',MAP_BIG.has(id));if(box&&b.parentNode!==box)box.appendChild(b)}
  /* each group in its order (moved only when it is out of order: every move is seen by the group's watcher) */
  for(const k in MAP_ORDER){const box=$(k);if(!box)continue;const want=MAP_ORDER[k].filter(id=>$(id)&&$(id).parentNode===box);
    if([...box.children].map(e=>e.id).join()!==want.join())for(const id of want)box.appendChild($(id))}
  const s=bar.querySelector('.bSet');if(s&&!s.classList.contains('mib'))mapIcon(s,ICON.gear,'Settings');
  const f=bar.querySelector('.bFull');if(f&&!f.classList.contains('mib'))mapIcon(f,ICON.full,'Full screen');
  for(const b of[s,f])if(b)b.classList.add('small');
  const t=$('mapSideT'),h=$('mapFan');if(t&&h)h.classList.toggle('dot',!!t.querySelector('.dot:not([hidden])'))}

/* ---------- the Quartermaster's tiles ---------- */
const FAV_SVG={
  heart:'<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0112 7.3 4.3 4.3 0 0119.5 10C19.5 15.4 12 20 12 20z"/>',
  shield:'<path d="M12 3l7.5 3v6c0 4.6-3.4 7.6-7.5 9-4.1-1.4-7.5-4.4-7.5-9V6z"/>',
  eye:'<path d="M2 12c2.6-4.4 6-6.5 10-6.5s7.4 2.1 10 6.5c-2.6 4.4-6 6.5-10 6.5S4.6 16.4 2 12z"/><circle cx="12" cy="12" r="3.4" fill="#2b2130"/>',
  hourglass:'<path d="M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9h10c0-5-5-6-5-9s5-4 5-9z"/>',
  sword:'<path d="M18.5 3l2.5 2.5-11 11-2.5-2.5z"/><path d="M5 14l5 5-1.5 1.5L7 19l-3 3-1.5-1.5 3-3-1.5-1.5z"/>',
  flame:'<path d="M12 2.5c1 4 6 6 6 11a6 6 0 01-12 0c0-3 1.6-4.6 2.8-5.6.2 2 1 3 2.2 3.4C10.6 8.6 11 5.6 12 2.5z"/>',
  snow:'<path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7" stroke-width="2.6" fill="none"/><path d="M9.5 3.5L12 6l2.5-2.5M9.5 20.5L12 18l2.5 2.5" stroke-width="1.8" fill="none"/>',
  frost:'<path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z"/>',
  men:'<circle cx="8" cy="7.5" r="3"/><path d="M2.5 20c0-4 2.4-6.5 5.5-6.5s5.5 2.5 5.5 6.5z"/><circle cx="16.5" cy="8.5" r="2.6"/><path d="M14 20c.2-3.2 1.2-5.3 2.5-5.3 2.7 0 5 2.1 5 5.3z"/>',
  mend:'<path d="M9.5 3h5v6.5H21v5h-6.5V21h-5v-6.5H3v-5h6.5z"/>',
  coin:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v9M9.5 9.5c0-1.2 1.2-2 2.5-2s2.5.8 2.5 2-1.2 1.8-2.5 2.3-2.5 1-2.5 2.2 1.2 2 2.5 2 2.5-.8 2.5-2" stroke="#2b2130" stroke-width="1.5" fill="none"/>',
  drum:'<ellipse cx="12" cy="8" rx="8" ry="3.2"/><path d="M4 8v8c0 1.8 3.6 3.2 8 3.2s8-1.4 8-3.2V8"/><path d="M6 11l3 6M12 12v6M18 11l-3 6" stroke="#2b2130" stroke-width="1.3" fill="none"/>',
  star:'<path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5-4.9-4.5 6.6-.8z"/>',
  blast:'<path d="M12 2l2 5.5 5.5-2.5-2.5 5.5L22 12l-5 2 2.5 5.5L14 17l-2 5-2-5-5.5 2.5L7 14l-5-2 5-1.5L4.5 5 10 7.5z"/>',
  wide:'<circle cx="12" cy="12" r="3.2"/><circle cx="12" cy="12" r="6.6" fill="none" stroke-width="2"/><circle cx="12" cy="12" r="9.8" fill="none" stroke-width="1.6" stroke-dasharray="3 2.4"/>',
  flag:'<path d="M5 2v20" stroke-width="2.2" fill="none"/><path d="M6 3h13l-3 4.5L19 12H6z"/>'
};
const FAV_GLYPH={b:['heart','men','mend','sword','shield'],r:['sword','eye','flame','hourglass','snow'],k:['blast','wide','snow','hourglass','flame'],
  w:['mend','eye','shield','snow','frost'],f:['coin','shield','coin','drum','hourglass'],h:['heart','sword','men','flag','hourglass'],s:['star','star','wide','coin','shield']};
const FAV_COL={b:'#a9c3e6',r:'#a6dc7e',k:'#ffa65a',w:'#8fe6ff',f:'#ffd24d',h:'#ff9a8a',s:'#cdb0ff'};
const favTile=(id)=>{const g=(FAV_GLYPH[id[0]]||[])[+id[1]-1]||'star',c=FAV_COL[id[0]]||'#ffe08a';return `<svg viewBox="0 0 24 24" class="fg" aria-hidden="true"><g fill="${c}" stroke="#2b2130" stroke-width="1.4" stroke-linejoin="round">${FAV_SVG[g]}</g></svg>`};
function shopTiles(){const tree=$('tree');if(!tree||tree.dataset.tiled==='1')return;tree.dataset.tiled='1';const up=Save.data.up;
  [...tree.querySelectorAll('.brc')].forEach((col,i)=>{const br=TREE[i];if(!br)return;
    const hd=col.querySelector('.hd');if(hd&&TOWERS[br.icon]&&typeof twinOf==='function'&&twinOf(br.icon)&&!hd.querySelector('.tw2')){const t=towerIcon(twinOf(br.icon),2,34);t.className='tw2';hd.appendChild(t);hd.classList.add('two')}
    [...col.querySelectorAll('.tn')].forEach((b,j)=>{const id=br.id+(j+1);b.innerHTML=favTile(id);b.dataset.id=id;
      if(!up[id])b.insertAdjacentHTML('beforeend',`<i class="tc">${MERIT_ICON}${COST[j+1]}</i>`)})})}

/* ---------- the backdrop: the map behind, blurred ---------- */
function polishBackdrop(sec){try{const m=$('mapCv');if(!sec||!m||!m.width)return;const c=document.createElement('canvas');c.width=320;c.height=180;c.getContext('2d').drawImage(m,0,0,320,180);
    sec.style.setProperty('--bd',`url(${c.toDataURL('image/jpeg',.72)})`);sec.classList.add('bd')}catch(e){}}

queueMicrotask(()=>{if(typeof UI==='undefined')return;
  mapIcons();const bar=document.querySelector('#sSelect .mapTop');if(bar)new MutationObserver(mapIcons).observe(bar,{childList:true});
  const tree=$('tree');if(tree)new MutationObserver(()=>{tree.dataset.tiled='';shopTiles()}).observe(tree,{childList:true});
  const sh0=UI.shop;UI.shop=function(){polishBackdrop($('sShop'));return sh0.apply(this,arguments)};
  const se0=UI.select;UI.select=function(){const r=se0.apply(this,arguments);mapIcons();mapFan(false);return r};
  document.addEventListener('pointerdown',e=>{const w=$('mapSide');if(w&&w.classList.contains('open')&&!w.contains(e.target))mapFan(false)},true)});

(()=>{const st=document.createElement('style');st.textContent=`
/* the map's bar */
#sSelect .mapTop{gap:8px;align-items:flex-start}
#sSelect .mapTop h2{font-size:52px;margin-top:4px}
#sSelect .mapTop .plaque{margin-top:12px}
#sSelect .mapTop .mib.home{min-width:0;margin:2px 4px 0 0}
#sSelect .mapTop .mib.home .mi{width:54px;height:54px;background:radial-gradient(circle at 35% 28%,#ffe9a8,#c9962e 72%);border-color:#6d4b0c;box-shadow:0 4px 0 #3a2806,inset 0 1px 0 rgba(255,255,255,.5)}
#sSelect .mapTop .mib.home .mi svg{width:28px;height:28px}
#sSelect .mapTop .mib.home .ml,#sSelect .mapTop .mib.small .ml{display:none}
#sSelect .mapTop .mib.small{min-width:0}
#sSelect .mapTop .mib.small .mi{width:46px;height:46px}
#sSelect .mapTop .mib.small .mi svg{width:26px;height:26px}
/* the groups: the three rooms at the bottom right, Play together and the lesser doors at the bottom left */
.mapBox{position:absolute;bottom:12px;z-index:3;display:flex;pointer-events:none}
.mapBox>*{pointer-events:auto}
#mapDock{right:18px;align-items:flex-end;gap:12px;margin-right:var(--sr,0px);margin-bottom:var(--sb,0px)}
#mapSide{left:0;bottom:16px;align-items:center;margin-bottom:var(--sb,0px)}
.fanH{position:relative;display:flex;align-items:center;height:70px;padding:0 6px 0 4px;border-radius:0 35px 35px 0;border:4px solid var(--brass);border-left:0;
  background:radial-gradient(circle at 40% 30%,#4a5390,#1b1f3d 75%);box-shadow:0 5px 0 rgba(0,0,0,.45),inset 0 3px 0 rgba(255,255,255,.15);cursor:pointer;zoom:var(--zs)}
.fanH .mi{display:grid;place-items:center;width:46px;height:46px}.fanH .mi svg{width:40px;height:40px}
.fanH .fc{width:22px;height:22px;transition:transform .16s}
#mapSide.open .fanH .fc{transform:rotate(180deg)}
.fanH:hover{filter:brightness(1.15)}.fanH:active{transform:translateY(2px)}
.fanH.dot::after{content:"!";position:absolute;top:-8px;right:-4px;width:22px;height:22px;border-radius:50%;display:grid;place-items:center;background:#e8574b;border:2px solid #10132a;color:#fff;font:900 14px/1 var(--ui)}
.fanT{display:flex;align-items:flex-end;gap:10px;margin-left:8px;padding:8px 14px 6px;border-radius:20px;background:rgba(10,12,26,.8);border:2px solid rgba(201,162,74,.7);box-shadow:0 5px 0 rgba(0,0,0,.35);
  transform-origin:left center;transform:translateX(-30px) scaleX(.5);opacity:0;visibility:hidden;transition:transform .16s ease-out,opacity .16s,visibility 0s .16s}
#mapSide.open .fanT{transform:none;opacity:1;visibility:visible;transition:transform .16s ease-out,opacity .16s,visibility 0s}
.fanT .mib{min-width:64px}.fanT .mib .mi{width:56px;height:56px}.fanT .mib .mi svg{width:34px;height:34px}
body.fr30 .fanT,body.fr30 .fanH .fc{transition:none}
body.dead .fanH{background:radial-gradient(circle at 40% 30%,#6a2028,#16070a 75%);border-color:#c9a24a}
body.dead .fanT{background:rgba(20,6,8,.85)}
#setRows>*,#chronPanel>.list>*{flex-shrink:0}
#sSelect #mapZoom{bottom:auto;top:50%;transform:translateY(-50%);margin-bottom:0}
/* the big ones: a medallion in a dark ring with a
   thin gold edge, the picture large in it, the name under it in gold letters with a dark edge and nothing behind them, more room between them */
.mib.big{min-width:92px;gap:0}
.mib.big .mi{width:76px;height:76px;border:4px solid #140f18;background:radial-gradient(circle at 50% 30%,#59607f,#262a40 62%,#171a2a);box-shadow:0 0 0 2px #c9a24a,0 6px 0 rgba(0,0,0,.5),inset 0 -6px 10px rgba(0,0,0,.45),inset 0 3px 0 rgba(255,255,255,.16)}
.mib.big .mi svg{width:54px;height:54px;filter:drop-shadow(0 2px 0 rgba(0,0,0,.45))}
.mib.big .ml,.fanT .mib .ml{position:relative;margin-top:-7px;padding:0;border:0;border-radius:0;background:none;box-shadow:none;font:900 15px/1 var(--ui);letter-spacing:.4px;text-transform:uppercase;color:#ffd84a;
  text-shadow:-2px 0 0 #24140a,2px 0 0 #24140a,0 -2px 0 #24140a,0 2px 0 #24140a,-1.5px -1.5px 0 #24140a,1.5px -1.5px 0 #24140a,-1.5px 1.5px 0 #24140a,1.5px 1.5px 0 #24140a,0 4px 0 rgba(0,0,0,.4)}
.fanT .mib .ml{font-size:13px;margin-top:-5px}
#mapDock{gap:20px}
#bWar.mib.big .mi{width:84px;height:84px}
#bWar.mib.big .mi svg{width:60px;height:60px}
.mib.big.dot::after,.fanH.dot::after{top:-2px;right:6px;width:26px;height:26px;font-size:17px;background:radial-gradient(circle at 40% 30%,#8ee05a,#3d9a24);border:2.5px solid #13240b;text-shadow:0 1px 0 rgba(0,0,0,.4)}
body.dead .mib.big .mi{border-color:#0c0406;background:radial-gradient(circle at 50% 30%,#7a2a32,#33090f 62%,#16070a);box-shadow:0 0 0 2px #c9a24a,0 6px 0 rgba(0,0,0,.5),inset 0 -6px 10px rgba(0,0,0,.5),inset 0 3px 0 rgba(255,255,255,.12)}
body.dead .mib.big .ml,body.dead .fanT .mib .ml{color:#efe6cc;text-shadow:-2px 0 0 #2a0508,2px 0 0 #2a0508,0 -2px 0 #2a0508,0 2px 0 #2a0508,-1.5px -1.5px 0 #2a0508,1.5px -1.5px 0 #2a0508,-1.5px 1.5px 0 #2a0508,1.5px 1.5px 0 #2a0508,0 4px 0 rgba(0,0,0,.4)}
body.zh .mib.big .ml,body.zh .fanT .mib .ml{letter-spacing:1px}
.fanH{border:4px solid #140f18;border-left:0;background:radial-gradient(circle at 40% 30%,#59607f,#262a40 62%,#171a2a);box-shadow:0 0 0 2px #c9a24a,0 6px 0 rgba(0,0,0,.5),inset 0 -6px 10px rgba(0,0,0,.45)}
body.dead .fanH{border-color:#0c0406;background:radial-gradient(circle at 40% 30%,#7a2a32,#33090f 62%,#16070a)}
.fanT{gap:16px;padding:10px 18px 8px}
.fanT .mib .mi{border:3px solid #140f18;background:radial-gradient(circle at 50% 30%,#59607f,#262a40 62%,#171a2a);box-shadow:0 0 0 2px #c9a24a,0 4px 0 rgba(0,0,0,.5)}
body.dead .fanT .mib .mi{border-color:#0c0406;background:radial-gradient(circle at 50% 30%,#7a2a32,#33090f 62%,#16070a)}
.mib{position:relative;display:flex;flex-direction:column;align-items:center;gap:3px;padding:0;margin:0;background:none;border:0;box-shadow:none;cursor:pointer;zoom:var(--zs);min-width:58px}
.mib[hidden]{display:none}
.mib .mi{width:50px;height:50px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 35% 28%,#4a5390,#1b1f3d 72%);border:3px solid var(--brass);box-shadow:0 4px 0 rgba(0,0,0,.45),inset 0 2px 0 rgba(255,255,255,.18);transition:transform .1s}
.mib .mi svg{width:30px;height:30px}
.mib .ml{font:800 12.5px/1 var(--ui);color:#fff;white-space:nowrap;padding:3px 7px 4px;border-radius:8px;background:rgba(10,12,26,.72);text-shadow:0 1px 0 #000}
.mib:hover .mi{filter:brightness(1.18)}
.mib:active .mi{transform:translateY(2px);box-shadow:0 2px 0 rgba(0,0,0,.45)}
.mib.dot::after{content:"!";position:absolute;top:-6px;right:0;width:22px;height:22px;border-radius:50%;display:grid;place-items:center;background:#e8574b;border:2px solid #10132a;color:#fff;font:900 14px/1 var(--ui);animation:mibp 1.6s ease-in-out infinite}
@keyframes mibp{50%{transform:scale(1.15)}}
body.fr30 .mib.dot::after{animation-timing-function:steps(16)}
body.dead .mib .mi{background:radial-gradient(circle at 35% 28%,#6a2028,#16070a 72%);border-color:#c9a24a}
/* the backdrop */
#sWar.bd,#sShop.bd{background:#0d1024;overflow:hidden}
#sWar.bd::before,#sShop.bd::before{content:"";position:absolute;inset:-24px;background:var(--bd) center/cover no-repeat;filter:blur(9px) brightness(.4) saturate(1.15);z-index:-1}
body.dead #sWar.bd,body.dead #sShop.bd{background:#120608}
/* the Quartermaster's tiles */
#tree .tn{width:44px;height:44px;border-radius:10px;margin-top:12px;padding:0;display:grid;place-items:center;background:radial-gradient(circle at 50% 40%,#2e3566,#141833);border:3px solid #474e7c;box-shadow:0 3px 0 rgba(0,0,0,.4);font-size:0;animation:none}
#tree .tn .fg{width:30px;height:30px;filter:grayscale(.75) brightness(.7)}
#tree .tn.can{border-color:var(--brass);animation:nodep 1.6s ease-in-out infinite}
#tree .tn.can .fg{filter:none}
#tree .tn.own{background:radial-gradient(circle at 50% 35%,#fff3c4,#c9962e 75%);border-color:#fff7dc;box-shadow:0 0 12px rgba(255,210,77,.55),0 3px 0 rgba(0,0,0,.4)}
#tree .tn.own .fg{filter:none}
#tree .tn.sel{outline:3px solid #ffe08a;outline-offset:3px}
#tree .tn .tc{position:absolute;left:50%;bottom:-11px;transform:translateX(-50%);display:flex;align-items:center;gap:1px;padding:1px 5px 1px 2px;border-radius:9px;background:#10132a;border:1.5px solid #c9a24a;font:800 11px/1 var(--ui);font-style:normal;color:#ffe08a;white-space:nowrap}
#tree .tn .tc svg{width:13px;height:13px}
#tree .pth.sealed .tn{opacity:.45}
#tree .tw>span{margin-top:11px;line-height:1.05}
#tree .pth .tw{height:84px}#tree .brc>.tw{height:86px}
#tree .brc .hd{position:relative;overflow:visible}
#tree .brc .hd .tw2{position:absolute;right:-12px;bottom:-6px;width:34px;height:34px;border-radius:50%;background:#12152b;border:2px solid var(--brass)}
#nodeInfo{background:linear-gradient(#262d5c,#151a36);border:3px solid #0d1024;box-shadow:inset 0 0 0 2px rgba(201,162,74,.55),0 6px 0 rgba(0,0,0,.35)}
body.dead #tree .tn{background:radial-gradient(circle at 50% 40%,#4a141c,#16070a);border-color:#5a1a20}
body.dead #tree .tn.own{background:radial-gradient(circle at 50% 35%,#ffb0a2,#8e0f14 75%);border-color:#e6dfc8}
body.dead #nodeInfo{background:linear-gradient(#3a1016,#16070a);box-shadow:inset 0 0 0 2px rgba(255,90,74,.45),0 6px 0 rgba(0,0,0,.4)}`;document.head.appendChild(st)})();

Lang.add(String.raw`
;; the map's buttons (0505v-polish.js)
Full screen
全屏

Settings
设置

Play together and more
一起玩及更多
`);
