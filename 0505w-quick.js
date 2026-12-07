/* ================= instant changes between menus, and one way back =================
   UI.go shuts the castle doors, swaps the scene and opens them once the new music is ready (about 1.3 s). Between menus (map, road sheet, War Room,
   Quartermaster, Almanac) it swaps at once, with no fade: a fading screen is see-through and the title battle running behind it shows.
   The doors stay for title <-> map, leaving a battle or story, the UI's inner go, and anything heavy (GO_HEAVYFN). A heavy call inside a quick change
   throws GO_HEAVY before doing anything and is redone behind the doors, so whatever ran before it in the caller runs twice (only ansStart and
   chronNext, both idempotent).
   one way back: every room reached from the map closes with a round gold arrow at its top left (BACK_SEL; CSS only, since some panels redraw).
   The button keeps its words, hidden, for the language table and screen readers. Settings and Chronicles scroll only their rows */
const GO_HEAVY={heavy:true};
const GO_MENUS=['sSelect','sStage','sShop','sBook','sWar'];
const GO_HEAVYFN=['play','intro','story2','story3','sideStory','stageRev','stageKing','stageDawn','replay','title'];
let goQuick=false;
const BACK_SEL='#bShopX,#bBookX,.panel .xbtn,#chronPanel [data-a=close],#campPanel>.btns [data-a=close]';
const goShown=()=>GO_MENUS.find(id=>{const e=$(id);return e&&!e.hidden});
function goMenu(){const w=$('wipe');if(w&&w.classList.contains('shut'))return false;
  for(const id of['sPause','sEnd']){const e=$(id);if(e&&!e.hidden)return false}return !!goShown()}
/* after every part's own wrappers (some are made in a timeout, 0505b-answer.js), so the heavy ones throw before anything else runs */
setTimeout(()=>setTimeout(()=>{if(typeof UI==='undefined')return;
  for(const k of GO_HEAVYFN){const f0=UI[k];if(typeof f0==='function')UI[k]=function(){if(goQuick){goQuick=false;throw GO_HEAVY}return f0.apply(this,arguments)}}
  const go0=UI.go;UI.go=function(fn,tip){if(!goMenu())return go0.apply(this,arguments);
    goQuick=true;
    try{fn()}catch(e){goQuick=false;if(e===GO_HEAVY)return go0.call(this,fn,tip);throw e}
    goQuick=false}}));
/* the rooms' way back, before their names */
for(const id of['bShopX','bBookX']){const b=$(id),top=b&&b.parentNode;if(top&&top.firstElementChild!==b)top.prepend(b)}
for(const b of document.querySelectorAll(BACK_SEL))b.title=b.textContent.trim()==='Close'?'Back':b.textContent.trim();

(()=>{const st=document.createElement('style');st.textContent=`
${BACK_SEL}{width:52px!important;height:52px!important;min-width:0!important;padding:0!important;flex:none;border-radius:50%!important;font-size:0!important;color:transparent!important;
  text-shadow:none!important;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M15 4L7 12l8 8' fill='none' stroke='%232a1c05' stroke-width='3.4' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center/28px no-repeat,radial-gradient(circle at 35% 28%,#ffe9a8,#c9962e 72%)!important;
  border:3px solid #6d4b0c!important;box-shadow:0 4px 0 #3a2806,inset 0 1px 0 rgba(255,255,255,.5)!important;cursor:pointer;zoom:var(--zs)}
:is(${BACK_SEL}):hover{filter:brightness(1.12)}
:is(${BACK_SEL}):active{transform:translateY(2px);box-shadow:0 2px 0 #3a2806!important}
#bShopX,#bBookX{margin-right:4px}
.panel .xbtn,#chronPanel [data-a=close],#campPanel>.btns [data-a=close]{position:absolute;left:16px;right:auto;top:16px;z-index:2}
#chronPanel>.btns:has(>[data-a=close]:only-child),#campPanel>.btns:has(>[data-a=close]:only-child){margin:0;padding:0;min-height:0}
#setPanel>h2,#chronPanel>h2,#campPanel>h2,#benchPanel>h2{padding-left:64px}
#setPanel,#chronPanel{display:flex;flex-direction:column;overflow:hidden!important}
#setPanel>*,#chronPanel>*{flex:none}
#setPanel>#setRows,#chronPanel>.list{flex:0 1 auto;min-height:0;overflow:auto;touch-action:pan-y;margin-right:-14px;padding-right:14px}`;document.head.appendChild(st)})();
