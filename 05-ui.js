/* ================= save ================= */
const Save={data:null,
  blank(){return{stars:LEVELS.map(()=>[0,0,0,0]),legend:LEVELS.map(()=>[0,0,0,0]),up:{},gems:0,inv:{oil:2,camp:1,charter:1},muted:false,music:true,sb:false,hero:'warden',diff:1,intro:false,ui:null,lang:null,tree:2,nums:false,dead:0,dstory:false,dstars:[0,0,0,0,0],dleg:[0,0,0,0,0],dstars2:[0,0,0,0,0],dleg2:[0,0,0,0,0],world:0,dawn:false,credRolled:false,seen:{},side:{},sideSeen:{},kit:['bastion','roost','kiln','well','farm'],tw:{}}},
  load(){const b=this.data=this.blank();try{let s=null,ver=0;for(const v of[4,3,2]){s=localStorage.getItem('holdfast.v'+v);if(s){ver=v;break}}
      if(s){const d=JSON.parse(s);if(d&&Array.isArray(d.stars)){d.stars.forEach((a,i)=>{const ti=ver<4&&i>=1?i+1:i;if(ti<b.stars.length&&Array.isArray(a))a.forEach((n,j)=>{if(j<4)b.stars[ti][j]=clamp(n|0,0,3)})});
          if(ver===4&&Array.isArray(d.legend))d.legend.forEach((a,i)=>{if(i<b.legend.length&&Array.isArray(a))a.forEach((n,j)=>{if(j<4)b.legend[i][j]=n?1:0})});
          if(ver>=3&&d.up)for(const br of TREE)for(let t=1;t<=5;t++)if(d.up[br.id+t])b.up[br.id+t]=1;if(d.tree!==2){if(b.up.s2){delete b.up.s2;b.up.s4=1}if(b.up.s3){delete b.up.s3;b.up.s5=1}}b.nums=!!d.nums;b.gems=Math.max(0,d.gems|0);for(const g of GOODS)b.inv[g.id]=d.inv&&d.inv[g.id]!=null?Math.max(0,d.inv[g.id]|0):g.start||1;
          if(d.seen&&typeof d.seen==='object')for(const k in d.seen)if(d.seen[k])b.seen[k]=1;b.muted=!!d.muted;b.music=d.music!==false;b.sb=!!d.sb;b.intro=!!d.intro;b.dead=d.dead===2?2:d.dead?1:0;b.dstory=!!d.dstory;b.world=d.world?1:0;b.dawn=!!d.dawn;b.credRolled=!!d.credRolled;if(Array.isArray(d.dstars))d.dstars.forEach((n,i)=>{if(i<5)b.dstars[i]=clamp(n|0,0,3)});if(Array.isArray(d.dleg))d.dleg.forEach((n,i)=>{if(i<5)b.dleg[i]=n?1:0});if(Array.isArray(d.dstars2))d.dstars2.forEach((n,i)=>{if(i<5)b.dstars2[i]=clamp(n|0,0,3)});if(Array.isArray(d.dleg2))d.dleg2.forEach((n,i)=>{if(i<5)b.dleg2[i]=n?1:0});/* settings read back from the save: sound volume, graphics, frame rate, frame counter, favoured spells, the small map's switch */
          if(typeof d.sfxv==='number')b.sfxv=clamp(d.sfxv,0,1);if(d.gfx!=null&&isFinite(+d.gfx))b.gfx=+d.gfx;if(d.fr!=null&&isFinite(+d.fr))b.fr=+d.fr;if(d.fps!=null)b.fps=+d.fps||0;if(Array.isArray(d.favs))b.favs=d.favs.filter(x=>typeof x==='string').slice(0,2);if(d.mini===false)b.mini=false;if(d.miniMin)b.miniMin=true;if(d.hauto)b.hauto=true;if(d.tw2)b.tw2=true;
          if(d.side&&typeof d.side==='object')for(const k in d.side){const r=d.side[k];if(r&&Array.isArray(r.s))b.side[k]={s:r.s.map(n=>clamp(n|0,0,3)),l:Array.isArray(r.l)?r.l.map(n=>n?1:0):r.s.map(()=>0)}}
          if(d.sideSeen&&typeof d.sideSeen==='object')for(const k in d.sideSeen)if(d.sideSeen[k])b.sideSeen[k]=1;if(d.sideAll)b.sideAll=true;if(Array.isArray(d.tried))b.tried=d.tried.slice(0,5).map(n=>n?1:0);if(d.ansAll)b.ansAll=true;
          if(HEROES[d.hero])b.hero=d.hero;if(d.diff===0||d.diff===2)b.diff=d.diff;if(d.ui===0||d.ui===1||d.ui===2)b.ui=d.ui;if(d.lang==='en'||d.lang==='zh')b.lang=d.lang;if(Array.isArray(d.kit))d.kit.forEach((k,i)=>{if(i<5&&TOWERS[k]&&roleOf(k)===i)b.kit[i]=k});
          /* the twins open in the War Room and what each cost in stars; an older save keeps, free, the ones its Nightfall wins opened */
          if(d.tw&&typeof d.tw==='object'){for(const k in d.tw)if(TWIN_ROAD[k]!=null)b.tw[k]=clamp(d.tw[k]|0,0,9)}else for(const k in TWIN_ROAD)if(b.stars[TWIN_ROAD[k]][1]>0)b.tw[k]=0}}
      else{const o=localStorage.getItem('holdfast.v1');if(o){const d=JSON.parse(o);if(d&&Array.isArray(d.stars))d.stars.forEach((n,i)=>{if(i<3)b.stars[i?i+1:0][0]=clamp(n|0,0,3)})}}}catch(e){}},
  store(){try{localStorage.setItem('holdfast.v4',JSON.stringify(this.data))}catch(e){}},
  earned(){return this.data.stars.reduce((s,a)=>s+a.reduce((x,y)=>x+y,0),0)+this.data.dstars.reduce((x,y)=>x+y,0)+this.data.dstars2.reduce((x,y)=>x+y,0)+sideStars()},
  /* stars are spent on twins in the War Room; the Quartermaster's favors are paid in Merit, one for every star won (0505u-warroom.js) */
  spent(){let n=0;const tw=this.data.tw||{};for(const k in tw)n+=tw[k]|0;return n},
  mspent(){let n=0;for(const k in this.data.up)if(this.data.up[k])n+=COST[+k.slice(1)]||0;return n},
  merit(){return this.earned()-this.mspent()},
  spentOn(b){let n=0;for(const k in this.data.up)if(k[0]===b&&this.data.up[k])n+=COST[+k.slice(1)]||0;return n},
  refund(b){for(const k in this.data.up)if(k[0]===b)delete this.data.up[k];this.store()},
  /* the twins open once the Ashen Caldera is won, and only the stars won after it, in the Hollow world and the side stories, pay for them
     (0505x-arena.js) */
  later(){return this.data.dstars.reduce((x,y)=>x+y,0)+this.data.dstars2.reduce((x,y)=>x+y,0)+sideStars()},
  free(){return this.later()-this.spent()},
  reset(){const l=this.data&&this.data.lang;this.data=this.blank();this.data.lang=l||null;try{for(const v of[1,2,3,4])localStorage.removeItem('holdfast.v'+v)}catch(e){}this.store()},
  allClear(){return this.data.stars.every(a=>a.every(n=>n>0))}};

/* ================= UI ================= */
const ICON={
  up:'<svg viewBox="0 0 30 30"><path d="M15 2.5l11.5 12.5h-6.5v12h-10v-12H3.5z" fill="#ffd24d" stroke="#2b2130" stroke-width="2.2" stroke-linejoin="round"/><path d="M15 6.5l6.8 7.4h-3.6" fill="none" stroke="#fff3b0" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M11.5 21.5h7M11.5 24.5h7" stroke="#c99a32" stroke-width="1.7"/></svg>',
  rally:'<svg viewBox="0 0 30 30"><path d="M8 27V4" stroke="#2b2130" stroke-width="4.6" stroke-linecap="round"/><path d="M8 27V4" stroke="#d9c6a0" stroke-width="2"/><path d="M9 5c5-2.4 8 2 15 0v10.5c-7 2-10-2.4-15 0z" fill="#3a8fd9" stroke="#2b2130" stroke-width="2" stroke-linejoin="round"/><path d="M11 8.4c4-1.2 6 1 10 .2" stroke="#a9d6ff" stroke-width="1.5" fill="none" stroke-linecap="round"/></svg>',
  send:'<svg viewBox="0 0 30 30"><path d="M9 21L25 5" stroke="#2b2130" stroke-width="5" stroke-linecap="round"/><path d="M9 21L25 5" stroke="#9a6a38" stroke-width="2.4" stroke-linecap="round"/><path d="M11.5 16.5l-8.5 3 1 3-2 4.5 4.5-2 3 1 3-8.5z" fill="#e2c25c" stroke="#2b2130" stroke-width="1.8" stroke-linejoin="round"/><path d="M10 17.5l2.6 2.6" stroke="#9a5a2a" stroke-width="2.2"/><path d="M21 14l1.3 3 3 1.3-3 1.3-1.3 3-1.3-3-3-1.3 3-1.3z" fill="#c78bff" stroke="#2b2130" stroke-width="1.2" stroke-linejoin="round"/></svg>',
  fix:'<svg viewBox="0 0 30 30"><path d="M6 22l9-9" stroke="#2b2130" stroke-width="7" stroke-linecap="round"/><path d="M6 22l9-9" stroke="#b57d47" stroke-width="3.5" stroke-linecap="round"/><path d="M13 5l12 12-4 4-5-5-3 1-4-4 1-3z" fill="#cfd6e0" stroke="#2b2130" stroke-width="2" stroke-linejoin="round"/></svg>',
  sell:'<svg viewBox="0 0 30 30"><ellipse cx="10.5" cy="23" rx="7.5" ry="3.2" fill="#c99a32" stroke="#2b2130" stroke-width="1.7"/><ellipse cx="10.5" cy="20" rx="7.5" ry="3.2" fill="#f4c542" stroke="#2b2130" stroke-width="1.7"/><ellipse cx="20" cy="24" rx="7" ry="3" fill="#c99a32" stroke="#2b2130" stroke-width="1.7"/><ellipse cx="20" cy="21" rx="7" ry="3" fill="#f4c542" stroke="#2b2130" stroke-width="1.7"/><circle cx="16" cy="10.5" r="7.6" fill="#ffd24d" stroke="#2b2130" stroke-width="1.8"/><circle cx="16" cy="10.5" r="5" fill="none" stroke="#c99a32" stroke-width="1.3"/><path d="M13.6 12.6l1.2-4.2 1.2 2 1.2-2 1.2 4.2z" fill="#c99a32"/></svg>',
  gold:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.2" fill="#f4c542" stroke="#2b2130" stroke-width="1.7"/><circle cx="12" cy="12" r="5.6" fill="none" stroke="#a8791a" stroke-width="1.6"/></svg>',
  soundOn:'<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="#f7edd3"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="#f7edd3" stroke-width="2" stroke-linecap="round"/></svg>',
  soundOff:'<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="#f7edd3"/><path d="M16.5 9.5l5 5M21.5 9.5l-5 5" stroke="#ff9b8c" stroke-width="2.2" stroke-linecap="round"/></svg>',
  star:'<svg viewBox="0 0 24 24"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" stroke-width="1.6" stroke-linejoin="round"/></svg>',
  starOn:'<svg viewBox="0 0 24 24"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" fill="#ffd24d" stroke="#7a5207" stroke-width="1.6" stroke-linejoin="round"/></svg>',
  gem:'<svg viewBox="0 0 24 24"><path d="M6 4h12l4 6-10 11L2 10z" fill="#5fd0f5" stroke="#2b2130" stroke-width="1.7" stroke-linejoin="round"/><path d="M2 10h20M9 4l-2 6 5 11 5-11-2-6" fill="none" stroke="#2b2130" stroke-width="1.1" stroke-linejoin="round"/><path d="M7 10l2-6h3v6z" fill="#c9f1ff" opacity=".7"/></svg>',
  day:'<svg class="big" viewBox="0 0 40 40"><g stroke="#ffd24d" stroke-width="3.5" stroke-linecap="round"><path d="M20 3v5M20 32v5M3 20h5M32 20h5M8 8l3.5 3.5M28.5 28.5L32 32M8 32l3.5-3.5M28.5 11.5L32 8"/></g><circle cx="20" cy="20" r="8.5" fill="#ffd24d" stroke="#2b2130" stroke-width="2"/></svg>',
  night:'<svg class="big" viewBox="0 0 40 40"><path d="M27 5a15 15 0 1 0 8 22A13 13 0 0 1 27 5z" fill="#cfd8ff" stroke="#2b2130" stroke-width="2" stroke-linejoin="round"/><path d="M8 8l1 3 3 1-3 1-1 3-1-3-3-1 3-1z" fill="#fff"/></svg>',
  storm:'<svg class="big" viewBox="0 0 40 40"><path d="M11 24a7 7 0 0 1 1-14 9 9 0 0 1 17 2 6 6 0 0 1 0 12z" fill="#aab4d6" stroke="#2b2130" stroke-width="2" stroke-linejoin="round"/><path d="M21 22l-5 8h5l-2 7 8-10h-5l3-5z" fill="#ffd24d" stroke="#2b2130" stroke-width="1.6" stroke-linejoin="round"/></svg>',
  crown:'<svg class="big" viewBox="0 0 40 40"><path d="M6 30V12l8 7 6-11 6 11 8-7v18z" fill="#ffd24d" stroke="#2b2130" stroke-width="2" stroke-linejoin="round"/><path d="M6 30h28v5H6z" fill="#e2a730" stroke="#2b2130" stroke-width="2" stroke-linejoin="round"/><circle cx="20" cy="24" r="2.6" fill="#e8574b"/></svg>',
  moon:'<svg class="big" viewBox="0 0 40 40"><circle cx="20" cy="20" r="14" fill="#c81e24" stroke="#2b2130" stroke-width="2"/><circle cx="14.500" cy="15.500" r="3.4" fill="#8e0f14"/><circle cx="25" cy="24.500" r="4.200" fill="#8e0f14"/><circle cx="26" cy="13" r="2.100" fill="#8e0f14"/><circle cx="15" cy="27" r="1.800" fill="#8e0f14"/></svg>',
  lock:'<svg viewBox="0 0 30 30"><path d="M10 14V9.5a5 5 0 0 1 10 0V14" fill="none" stroke="#2b2130" stroke-width="6"/><path d="M10 14V9.5a5 5 0 0 1 10 0V14" fill="none" stroke="#cfd6e0" stroke-width="2.6"/><rect x="6" y="13" width="18" height="13" rx="3" fill="#cfd6e0" stroke="#2b2130" stroke-width="2"/><circle cx="15" cy="19.5" r="2" fill="#2b2130"/></svg>',
  full:'<svg viewBox="0 0 24 24"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" fill="none" stroke="#f7edd3" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  oil:'<svg viewBox="0 0 40 40"><path d="M13 17h14l4 8v6a6 6 0 0 1-6 6H15a6 6 0 0 1-6-6v-6z" fill="#b57d47" stroke="#2b2130" stroke-width="2" stroke-linejoin="round"/><rect x="12" y="13" width="16" height="5" rx="2" fill="#8c5c30" stroke="#2b2130" stroke-width="1.8"/><path d="M9 27h22" stroke="#3b2a22" stroke-width="2.4"/><path d="M20 2c3.5 3.5 6.5 6 5.5 10.5a5.5 5.5 0 0 1-11 0C14.5 10 16 8.5 17 7c.2 2 1 3 2 3 1-3 0-5 1-8z" fill="#ff9a3c" stroke="#2b2130" stroke-width="1.6" stroke-linejoin="round"/><path d="M20 8c1.2 2 2 3 1.2 5a1.8 1.8 0 0 1-3 0c0-2 .8-3 1.8-5z" fill="#ffe08a"/></svg>',
  camp:'<svg viewBox="0 0 40 40"><path d="M7 35V15l3.5-6 3.5 6v20M16.5 35V12l3.5-6 3.5 6v23M26 35V15l3.5-6 3.5 6v20" fill="#b57d47" stroke="#2b2130" stroke-width="2" stroke-linejoin="round"/><path d="M5 24h30" stroke="#2b2130" stroke-width="4" stroke-linecap="round"/><path d="M5 24h30" stroke="#e2b84d" stroke-width="2" stroke-linecap="round"/><path d="M33 4l-5 9" stroke="#2b2130" stroke-width="4" stroke-linecap="round"/><path d="M33 4l-5 9" stroke="#dfe5ee" stroke-width="1.8" stroke-linecap="round"/></svg>',
  charter:'<svg viewBox="0 0 40 40"><path d="M9 5h20a3 3 0 0 1 3 3v23a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3z" fill="#f1e9d6" stroke="#2b2130" stroke-width="2"/><path d="M11 12h16M11 17h16M11 22h9" stroke="#8c5c30" stroke-width="2" stroke-linecap="round"/><circle cx="26" cy="27" r="6" fill="#f4c542" stroke="#7a5207" stroke-width="1.8"/><circle cx="26" cy="27" r="2.6" fill="none" stroke="#7a5207" stroke-width="1.4"/></svg>',
  aim0:'<svg viewBox="0 0 30 30"><path d="M5 27V13a10 10 0 0 1 20 0v14" fill="none" stroke="#2b2130" stroke-width="6.5" stroke-linejoin="round"/><path d="M5 27V13a10 10 0 0 1 20 0v14" fill="none" stroke="#cfd6e0" stroke-width="3" stroke-linejoin="round"/><path d="M15 9v13M9.5 17l5.5 5.5 5.5-5.5" fill="none" stroke="#2b2130" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M15 9v13M9.5 17l5.5 5.5 5.5-5.5" fill="none" stroke="#ffd24d" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  aim1:'<svg viewBox="0 0 30 30"><circle cx="13" cy="17" r="10.5" fill="none" stroke="#2b2130" stroke-width="5"/><circle cx="13" cy="17" r="10.5" fill="none" stroke="#f7edd3" stroke-width="2.2" stroke-dasharray="4 3"/><path d="M8 11h10v-4h-2.5v2h-2.5v-2h-2.5v2H8z" fill="#cfd6e0" stroke="#2b2130" stroke-width="1.6" stroke-linejoin="round"/><rect x="9.5" y="11" width="7" height="12" fill="#cfd6e0" stroke="#2b2130" stroke-width="1.8"/><circle cx="24" cy="20" r="4" fill="#e8574b" stroke="#2b2130" stroke-width="1.8"/></svg>',
  aim2:'<svg viewBox="0 0 30 30"><path d="M15 27s-11-7-11-15a6 6 0 0 1 11-3 6 6 0 0 1 11 3c0 8-11 15-11 15z" fill="#e8574b" stroke="#2b2130" stroke-width="2.4" stroke-linejoin="round"/><path d="M7 15h4l2-5 2 10 2-7 1.5 2H23" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  cancel:'<svg viewBox="0 0 30 30"><path d="M9 9l12 12M21 9L9 21" stroke="#f7edd3" stroke-width="3.6" stroke-linecap="round"/></svg>',
  zoomOut:'<svg viewBox="0 0 24 24"><circle cx="10" cy="10" r="6.5" fill="none" stroke="#f7edd3" stroke-width="2.6"/><path d="M15 15l5.5 5.5" stroke="#f7edd3" stroke-width="3" stroke-linecap="round"/><path d="M7.5 10h5" stroke="#f7edd3" stroke-width="2" stroke-linecap="round"/></svg>',
  zoom:'<svg viewBox="0 0 24 24"><circle cx="10" cy="10" r="6.5" fill="none" stroke="#f7edd3" stroke-width="2.6"/><path d="M15 15l5.5 5.5" stroke="#f7edd3" stroke-width="3" stroke-linecap="round"/><path d="M7.5 10h5M10 7.5v5" stroke="#f7edd3" stroke-width="2" stroke-linecap="round"/></svg>',
  gear:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7.6" fill="none" stroke="#f7edd3" stroke-width="4.6" stroke-dasharray="2.98 2.99"/><circle cx="12" cy="12" r="5.4" fill="none" stroke="#f7edd3" stroke-width="2.8"/></svg>',
  purse:'<svg viewBox="0 0 40 40"><rect x="5" y="16" width="30" height="19" rx="3" fill="#8c5c30" stroke="#2b2130" stroke-width="2"/><path d="M5 20a15 9 0 0 1 30 0z" fill="#b57d47" stroke="#2b2130" stroke-width="2" stroke-linejoin="round"/><rect x="17" y="19" width="6" height="8" rx="1.5" fill="#f4c542" stroke="#2b2130" stroke-width="1.6"/><circle cx="12" cy="9" r="3.5" fill="#f4c542" stroke="#2b2130" stroke-width="1.4"/><circle cx="28" cy="7" r="3" fill="#f4c542" stroke="#2b2130" stroke-width="1.4"/></svg>'
};
const BEAT={gnaw:'A Powder Kiln clears a whole pack at once. An Ironhold holds several while it reloads.',brute:'Never let it reach a Roost first. Stop it at an Ironhold and pour arrows in.',
  shield:'Moonwell bolts ignore the armor entirely. Arrows and kegs lose two thirds of their damage.',skirm:'They hurt towers from range, Moonwells included. Kill them fast with Roosts or catch them in a Kiln blast.',
  bat:'Only Roosts and Moonwells can touch it, and nothing can hold it. Keep at least one Roost near the gate.',sapper:'Towers aim at sappers first. Give them range and time: a Roost ahead of your Ironhold usually drops it before it arrives.',
  torch:'Kill them before they throw: a burning tower loses health until someone puts the fire out. Keep a Moonwell in reach of your front towers, or Hob beside them.',
  shaman:'Kill it first or the pack never dies. Its magic resistance means arrows and kegs work better than Moonwells.',boss:'Pin it at your strongest Ironhold, keep a Moonwell mending, and spend Starfall and an Oil pot on it.'};
Object.assign(BEAT,HORDE_BEAT);   /* the horde's new kinds and its bosses (0484-horde.js) */
/* MAPROAD, MAPPATH and NODES (the road on the world map and its stops) are in 0499-map.js */
const wonDay=i=>plSave().stars[i][0]>0;
const HERO_ROAD={mason:0,hunter:1,witch:2,keeper:3,rider:4};
const heroOpen=k=>k==='warden'||wonDay(HERO_ROAD[k]);
const heroNeed=k=>LEVELS[HERO_ROAD[k]].name;
/* each road won opens the two final forms of one tower: Ironhold, Roost, Kiln, Moonwell, Toll house, in road order */
const FORM_ROAD={bastion:0,roost:1,kiln:2,well:3,farm:4,gate:4,muster:0,gallery:1,flail:2,loom:3,drum:4,hook:1};
const formOpen=(type,br)=>G.sandbox||FORM_ROAD[type]==null||wonDay(FORM_ROAD[type]);
const formNeed=type=>LN(LEVELS[FORM_ROAD[type]]);
const ROMAN=['I','II','III'];

const UI=(()=>{
  const menu=$('menu'),info=$('info'),hud=$('hud'),cache={};let hintFor=null,bannerT=0,mapDone=false,sbMul=1,sbOpen=null,sbShow=false,sbSide=false,going=false;const thumbs=[];
  const el=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e};
  const set=(id,v)=>{if(cache[id]!==v){cache[id]=v;$(id).textContent=v;return true}return false};
  const stars=n=>[0,1,2].map(i=>`<span class="${i<n?'on':'off'}">${ICON.star}</span>`).join('');
  const cur=(icon,txt)=>`<span class="cur">${ICON[icon]}${txt}</span>`;
  /* castle doors close, the scene changes behind them, they open again */
const TIPS=['Whatever tower the enemy reaches first is the one they stop and break. Put an Ironhold there.','A Moonwell mends every tower in its reach, and heroes too.','Sappers run for the first tower they meet. Give your Roosts room to shoot them.','Shieldbearers shrug off arrows and kegs. Moonwell bolts go straight through.','Towers do not mend by themselves. Repair them between waves, keep a Moonwell in reach, or send Hob Stonewright.','A repair takes time and the tower cannot fight while it lasts. The masons will not start while the tower is being hit.','A burning tower loses health until the fire is out. Repair it, let a Moonwell reach it, or stand Hob beside it.','Sending a wave early pays gold for every second you skip.','Each road has one golden site for a tower found nowhere else.','Your hero has a skill. The star by the portrait fires it.','A tower shoots whatever is attacking it before anything else. Only sappers come first.','Anyone on foot swings at a hero within reach as they pass. Keep Corin and Maeve a few steps off the road.','A Toll gate stands on the road itself, on a toll site, and takes a toll from everyone who passes. Nothing knocks it down, but a Sapper blows it open for a while.','A Tithe barn pays a purse when each wave begins. Keep it at the back, where nothing can reach it.','Every tower can be told what to shoot first. Tap it, then the aim button under its menu: the lead enemy, the nearest, or the toughest.','Pinch or scroll to look closer, and drag to move the view. The magnifier at the top does the same.','Some of what stands beside the road is awake. Nothing marks it: tap it when it moves.'];
const DTIPS=['They remember the way to the castle.','Count the bodies on the road. Then count them again.','The masons will not say what the towers are built of now.','Do not look at the mountain. It is looking at the road.','Nothing here stays buried.','The heart over the well still beats. Nobody asks whose it was.','You held the road against the living. Now hold it against everyone who ever died on it.','Whatever the dead reach first is what they stop and break. Put a Bonehold there.','A Bloodwell mends every tower in its reach, and heroes too.','Screamers run for the first tower they meet. Give your Gallows Roosts room to shoot them.','What burns stays down.','Build on a grave and it closes.','Count the waves. Every third one comes with the moon.','A Bloat that dies at your wall takes some of the wall with it.','There are no masons in the long night. What a tower kills at its gate, it drinks.','Hob the Gravedigger cannot mend a wall, but stand him on a grave and he digs the tower back out.','Whoever carries a coffin is not the one to worry about.','The Grave toll takes something from everyone who passes. The dead do not argue.','Some of what stands beside the road is looking back. Tap it when its light is lit.'];
/* said at the gate on the way into the last two living roads, before anyone knows why it matters */
const OMENS={3:['The scouts counted the camp fires above the pass last night. Every tent faces the mountain. None faces the castle.','A prisoner was asked why the horde came down. He said: because it woke up. He would not say what.'],
  4:['Nobody has asked why they never once turned back.','The Warlord has burned nothing since the pass. His whole host is on this road, and not one of them is behind him.','The Bone shamans have stopped chanting. The scouts say that is when the mountain started to hum.']};
/* written in the margin of the living Almanac */
const SCOUT={gnaw:"They do not loot and they do not stop to eat. Whatever they are doing on the King's Road, it is not raiding.",
  shaman:'They do not chant at the castle. They stand with their backs to it and chant at the mountain, the way you would sing to something you wanted to stay asleep.',
  boss:'He has not burned one village since the pass. Prisoners say he never looks at the road ahead, only behind him.'};
  /* castle doors close, the scene changes behind them, and they stay shut until the music for the new scene is ready */
  function go(fn,tip){if(going)return;if(REDUCED){fn();return}going=true;const w=$('wipe');$('wipeTip').textContent=tip||pick(DEAD?DTIPS:TIPS);w.classList.add('shut');SFX.door();
    setTimeout(()=>{fn();const t0=performance.now(),iv=setInterval(()=>{const dt=performance.now()-t0;if((dt>700&&Music.ready())||dt>4500){clearInterval(iv);w.classList.remove('shut');going=false;if(goNext){const f=goNext;goNext=null;go(f)}}},60)},540)}
  /* a change asked for while the wipe is still opening is queued and made after it, not dropped */
  let goNext=null;const goLater=fn=>{if(going)goNext=fn;else go(fn)};

  /* the Almanac's measures: five notches on one scale for the whole game, so towers compare at a glance. Walls, Hit and enemy health use a
     square root or log scale so a Gnawling and a Warlord both fit. Brass is the base value; green is what a favor, or the upgrade looked at,
     adds. The toggle at the top of the Almanac shows numbers instead (Save.data.nums) */
  const SCALE={man:[0,300,'sqrt'],boost:[0,.3],haste:[0,.5],crit:[0,.5],walls:[0,1900,'sqrt'],armor:[0,.6],hit:[0,180,'sqrt'],speed:[2.5,.5],reach:[0,300],mend:[0,45],blast:[0,80],purse:[0,160],toll:[0,3],ehp:[40,2900,'log'],espd:[0,74],bite:[0,45],gold:[5,250,'log'],move:[0,150],pin:[0,5]};
  function notches(k,v){const s=SCALE[k];let u;if(s[2]==='log')u=Math.log(Math.max(v,s[0])/s[0])/Math.log(s[1]/s[0]);else{u=(v-s[0])/(s[1]-s[0]);if(s[2]==='sqrt')u=Math.sqrt(Math.max(0,u))}return Math.round(clamp(u,0,1)*10)/2}
  function pipRow(label,k,base,eff,txt){const a=notches(k,base),b=Math.max(a,notches(k,eff));let p='';for(let i=0;i<5;i++){const cl=i+1<=a?'f':i+.5===a?'h':i+1<=b?'g':i+.5===b?'gh':'';p+=`<i class="${cl}"></i>`}
    return `<div class="l">${label}</div><div class="p">${p}</div>${Save.data.nums?`<div class="v">${txt}</div>`:'<div class="v"></div>'}`}
  function figRow(label,n,m){let p='';for(let i=0;i<Math.max(n,m);i++)p+=`<i${i>=n?' class="g"':''}></i>`;return `<div class="l">${label}</div><div class="fig">${p||'<span>none</span>'}</div>${Save.data.nums?`<div class="v">${m}</div>`:'<div class="v"></div>'}`}
  /* what a tower measures at a level: raw is the thing itself, eff what it is with the favors bought */
  function measures(type,l,br){const D=TOWERS[type],v=k=>statOf(type,l,br,k),o=[],f1=x=>String(Math.round(x));
    if(type!=='gate')o.push({k:'walls',label:'Walls',raw:v('hp'),eff:hpOf(type,l,br),f:f1});
    if(v('block')||type==='bastion')o.push({k:'holds',label:'Holds',raw:v('block'),eff:blockOf(type,l,br)});
    if(v('armor'))o.push({k:'armor',label:'Armor',raw:v('armor'),eff:v('armor'),f:x=>Math.round(x*100)+'%'});
    let hit=null;if(type==='bastion')hit=[v('dmg')/v('rate'),v('dmg')/v('rate')];
    else if(type==='roost'){const hk=l===2&&br!=='b',n=l===2&&br==='b'?4:l>=1&&!hk?2:1,cr=hk?HAWK.dbl:1,b=v('dmg')*n*cr/v('rate'),w=hk?HAWK.dmg/HAWK.rate:0;hit=[b+w,b*(1+.12*perk('r1'))/(1-.15*perk('r4'))+w]}   /* the Hawkeye: arrows at the harried prey, and the hawk's claws */
    else if(type==='kiln'){const b=v('dmg')/v('rate');hit=[b,b*(1+.15*perk('k1'))/(1-.15*perk('k4'))];if(l===2&&br==='b'&&typeof FOWL!=='undefined')o.push({k:'pin',label:'Holds down',raw:FOWL.hold,eff:FOWL.hold,f:x=>x+' s'})}   /* the Fowler's Mortar's net (0490v-forms.js) */
    else if(type==='well'&&l===2&&br==='b'&&typeof LANCE!=='undefined'){const b=v('dmg')/v('rate')+LANCE.dmg/LANCE.every;hit=[b,b]}   /* the Moonlance: bolts and the lance */
    else if(type==='muster'){const n=v('troops'),b=n*v('tdmg')/v('trate');hit=[b,b];o.push({k:'men',label:'Men',raw:n,eff:n});o.push({k:'man',label:'Each man',raw:v('thp'),eff:Math.round(v('thp')*(1+.15*perk('b1'))),f:f1})}
    else if(type==='gallery'){const b=(v('pierce')?1:v('archers'))*v('dmg')/v('rate');hit=[b,b*(1+.12*perk('r1'))]}
    else if(type==='flail'){const b=v('dmg')/v('rate');hit=[b,b*(1+.15*perk('k1'))]}
    else if(type==='loom'){const b=v('dmg')*1.8/v('rate');hit=[b,b]}
    else if(type==='drum'){o.push({k:'haste',label:'Haste',raw:v('haste'),eff:v('haste'),f:x=>'+'+Math.round(x*100)+'%'});o.push({k:'boost',label:'Sight',raw:v('boost'),eff:v('boost'),f:x=>'+'+Math.round(x*100)+'%'});o.push({k:'crit',label:'Crits',raw:v('crit'),eff:v('crit'),f:x=>Math.round(x*100)+'%'})}
    else if(type==='hook'){const b=v('dmg')/v('rate');hit=[b,b];o.push({k:'pin',label:'Holds down',raw:v('pin'),eff:v('pin'),f:x=>x+' s'})}   /* the Harpoon post (0490q-hook.js): how long a flyer stays down */
    else if(type==='lantern'||type==='obelisk')hit=[v('dmg'),v('dmg')];
    else if(v('dmg')&&v('rate')){const b=v('dmg')/v('rate');hit=[b,b]}
    if(hit)o.push({k:'hit',label:'Hit',raw:hit[0],eff:hit[1],f:x=>Math.round(x)+'/s'});
    if(type==='roost'||type==='kiln'||type==='hide'||type==='spire'||type==='font'||type==='gallery'||type==='flail'||type==='loom')o.push({k:'speed',label:'Speed',raw:v('rate'),eff:v('rate')*(type==='roost'?1-.15*perk('r4'):type==='kiln'?1-.15*perk('k4'):1),f:x=>x.toFixed(1)+'s'});
    if(v('range')&&type!=='gate'){const r=v('range');o.push({k:'reach',label:'Reach',raw:r,eff:r*(type==='roost'?1+.1*perk('r2'):type==='well'?1+.12*perk('w2'):1),f:f1})}
    if(D.heal)o.push({k:'mend',label:'Mends',raw:v('heal'),eff:v('heal')*(type==='well'?1+.3*perk('w1'):1),f:x=>Math.round(x)+'/s'});
    if(D.splash)o.push({k:'blast',label:'Blast',raw:v('splash'),eff:v('splash')*(type==='kiln'?1+.15*perk('k2'):1),f:f1});
    if(D.pay)o.push({k:'purse',label:'Purse',raw:v('pay'),eff:v('pay'),f:x=>x+' a wave'});
    if(D.toll)o.push({k:'toll',label:'Toll',raw:v('toll'),eff:v('toll'),f:x=>'× '+x});
    if(typeof fvMeasure==='function')fvMeasure(type,l,br,o);   /* the twins' halves of the favors (0505t-favorkinds.js) */
    return o}
  /* the bars for a tower at a level; with cmp (the level it is at now) the green is what the upgrade adds */
  function statBars(type,l,br,cmp){const now=measures(type,l,br),was=cmp!=null?measures(type,cmp,null):null;let h='';
    for(const m of now){const w=was&&was.find(q=>q.k===m.k);if(m.k==='holds'||m.k==='men'){h+=figRow(m.label,w?w.eff:m.eff,m.eff);continue}h+=pipRow(m.label,m.k,w?w.eff:m.raw,m.eff,m.f(m.eff))}
    return `<div class="bars">${h}</div>`}
  function statList(type,l,cmp,br){const o=[];if(typeof dmgChip==='function'&&dmgChip(type))o.push(dmgChip(type));   /* physical or magic (0505d-wards.js) */if(type==='gate')o.push('<li>cannot be knocked down</li>');
    if(type==='gate'){const v=k=>statOf(type,l,br,k);if(v('hold'))o.push('<li>holds a Gnawling 1s</li>');if(v('blood'))o.push(`<li><b>${Math.round(v('blood')*100)}%</b> of their health from payers</li>`);if(v('bounty'))o.push(`<li><b>+${Math.round(v('bounty')*100)}%</b> gold for kills within 175</li>`)}
    if(type==='farm'){const v=k=>statOf(type,l,br,k);if(v('rake'))o.push(`<li><b>${Math.round(v('rake')*100)}%</b> interest a wave</li>`);if(v('vault'))o.push('<li>doubled after a wave with no tower lost</li>')}
    if(type==='well')o.push(`<li>bolts leap to <b>${statOf(type,l,br,'chain')}</b></li>`);
    if(type==='muster'){const v=k=>statOf(type,l,br,k);o.push(`<li><b>${v('troops')}</b> men, <b>${v('thp')}</b> health each</li>`);if(v('charge'))o.push(`<li>charge every <b>${v('charge')}</b>s</li>`);if(v('hound'))o.push('<li>pull Sappers down</li>');if(v('bow')){o.push(`<li>bows reach <b>${v('brange')}</b>, flyers too</li>`);o.push(`<li>a volley every <b>${v('volley')}</b>s</li>`)}}
    if(type==='gallery'){const v=k=>statOf(type,l,br,k);if(v('pierce')){o.push('<li>one bolt through everything in line</li>');o.push('<li>hits flyers, ignores <b>50%</b> armor</li>')}else{o.push(`<li><b>${v('archers')}</b> rockets a salvo</li>`);if(v('fire'))o.push('<li>burning rockets, a rain of fire every third salvo</li>')}}
    if(type==='flail'){const v=k=>statOf(type,l,br,k);if(v('crush')){o.push(`<li>stuns <b>${v('stun')}</b>s</li>`);o.push('<li>throws them off any tower</li>')}else{o.push(`<li>splits both ways, <b>${Math.round(v('len')*.5)}</b>+ each</li>`);o.push('<li>hits whatever attacks it</li>');o.push(`<li>tosses <b>${v('stun')}</b>s</li>`);if(v('burn'))o.push(`<li>the magma burns <b>${v('burn')}</b>s</li>`)}}
    if(type==='loom'){const v=k=>statOf(type,l,br,k);o.push(`<li>the hex grows <b>8</b> steps, +${Math.round(v('ramp')*100)}% each</li>`);if(v('snap'))o.push(`<li>lightning for <b>${v('snap')}</b> at full strength</li>`);if(v('fly'))o.push(`<li>flies where you send her, throws within <b>${v('wr')}</b></li>`);if(v('pot'))o.push(`<li>each bottle bursts over <b>${v('pot')}</b></li>`);if(v('silk'))o.push('<li>slows, then a toad</li>')}
    if(type==='drum'){const v=k=>statOf(type,l,br,k);o.push(`<li>towers in earshot reload <b>${Math.round(v('haste')*100)}%</b> faster</li>`);if(v('hero'))o.push(`<li>hero hits <b>${Math.round(v('hero')*100)}%</b> harder</li>`);if(v('volley'))o.push('<li>first volley each wave</li>');if(v('heal'))o.push('<li>puts fires out</li>')}
    return statBars(type,l,br,cmp)+(o.length?'<ul class="stats">'+o.map(LT).join('')+'</ul>':'')}
  /* the ring: a dark iron band with brass studs; the tiles and round buttons sit on it (R is its radius in the menu's own pixels) */
  const R=78,RING=(()=>{let s='<div class="ring"><svg viewBox="0 0 180 180"><circle cx="90" cy="90" r="78" fill="none" stroke="#120d17" stroke-width="13"/><circle cx="90" cy="90" r="78" fill="none" stroke="#3a2f42" stroke-width="8"/><circle cx="90" cy="90" r="80.6" fill="none" stroke="rgba(255,236,190,.16)" stroke-width="1.4"/>';
    for(let i=0;i<28;i++){const a=i/28*TAU;s+=`<circle cx="${(90+Math.cos(a)*78).toFixed(1)}" cy="${(90+Math.sin(a)*78).toFixed(1)}" r="2.1" fill="#9a7a44" stroke="#120d17" stroke-width="1"/>`}return s+'</svg></div>'})();
  const onRing=deg=>[Math.round(Math.cos(deg*Math.PI/180)*R),Math.round(Math.sin(deg*Math.PI/180)*R)];
  function placeMenu(x,y){const sp=camS(x,y);x=sp.x;y=sp.y;const z=UIZ,mx=Math.max(118,112*z),cx=clamp(x,mx,VW-mx),cy=clamp(y-16,Math.max(150,112*z+50),H-130*z),gap=114*z+12;menu.style.left=cx+'px';menu.style.top=cy+'px';menu.hidden=false;menu.innerHTML=RING;
    info.style.left=(cx<VW/2?cx+gap:cx-gap-268)+'px';info.style.top=clamp(cy-110,66,H-330)+'px';return{cx,cy}}
  function option(dx,dy,inner,price,delay){const b=el('button','opt',inner+(price!=null?`<span class="pr">${price}</span>`:''));b.style.left=dx+'px';b.style.top=dy+'px';b.style.animationDelay=(delay||0)+'s';menu.appendChild(b);return b}
  function nope(b){b.classList.remove('nope');void b.offsetWidth;b.classList.add('nope');SFX.deny()}
  const price=n=>n;
  const mark=b=>[...menu.children].forEach(c=>c.classList.toggle('sel',c===b));

  function openBuild(plot){inspect(null);closeMenu();G.sel={plot};G.heroSel=false;placeMenu(plot.x,plot.y);
    if(plot.ruin&&typeof ruinMenu==='function'){ruinMenu(plot,{option,onRing,mark,nope,info,price,menu});refresh();return}   /* a golden site's ruin: Repair (0490k-works.js) */
    const list=plot.special?[plot.special]:typeof buildList==='function'?buildList():ORDER,pos=plot.special?[onRing(-90)]:(typeof ringAngles==='function'?ringAngles(list.length):[-90,-162,-18,126,54]).map(onRing);   /* six: the kit's five and the Harpoon post (0490q-hook.js) */
    list.forEach((k,i)=>{const D=TOWERS[k],ban=barred(k),b=option(pos[i][0],pos[i][1],'',ban?'Barred':price(D.cost[0]),i*.03);b.prepend(towerIcon(k,1,52));if(ban)b.classList.add('off');else b.dataset.cost=D.cost[0];b.setAttribute('aria-label',`${NM(D,0)}, ${D.cost[0]} gold`);
      b.onclick=()=>{SFX.click();
        if(G.pick===k){if(!ban&&G.gold>=D.cost[0]){buildTower(plot,k);closeMenu();hint(null)}else nope(b);return}
        G.pick=k;mark(b);G.preview={x:plot.x,y:plot.y,r:spReach(plot,k),r2:0};const can=G.gold>=D.cost[0];
        info.innerHTML=`<h3>${NM(D,0)}</h3><div class="role">${DWT(D.role)}</div><p>${TDESC(D)}</p>${statList(k,0)}<p class="tip${can&&!ban?'':' no'}">${ban?'Not allowed under these rules':can?'Tap again to build':'Not enough gold yet'}</p>`;info.hidden=false}});
    if(typeof siteHelp==='function')siteHelp(plot,{option,onRing,mark,info});   /* a special site's ? (0505r-sitekinds.js) */
    refresh()}
  const AIMS={roost:1,kiln:1,well:1,hide:1,spire:1,font:1,obelisk:1,gallery:1,loom:1};
  function openTower(t){inspect(null);closeMenu();G.sel={tower:t};G.heroSel=false;placeMenu(t.x,t.y-18);const D=t.def,max=D.max||3;
    G.preview={x:t.x,y:t.y,r:reach(t),r2:0};
    if(D.temp){info.innerHTML=`<h3>${tname(t)}</h3><div class="role">${Math.ceil(t.life)} seconds left, ${Math.round(t.hp)} of ${t.maxHp} health</div><div class="hpbar"><i style="width:${t.hp/t.maxHp*100}%"></i></div>${statList(t.type,0)}<p>${TDESC(D)}</p>`;info.hidden=false;return}
    const show=(mode,br)=>{const l=t.lvl-1,hpf=Math.round(t.hp)+' of '+t.maxHp;
      if(mode==='up'){const can=G.gold>=D.cost[t.lvl];G.preview.r=rangeFor(t.type,t.lvl,br);
        info.innerHTML=`<h3>${br==='b'?ALTN(D):NM(D,t.lvl)}</h3><div class="role">${t.lvl===2&&D.alt?'One of two final forms':'Upgrade to level '+(t.lvl+1)}</div><p>${DWT(br==='b'?D.alt.up:D.up[t.lvl])} Fully repairs the tower.</p>${statList(t.type,t.lvl,l,br)}<p class="tip${can?'':' no'}">${can?'Tap again to upgrade':'Not enough gold yet'}</p>`}
      else if(mode==='sell'){info.innerHTML=`<h3>Sell ${tname(t)}</h3><div class="role">Returns ${sellValue(t)} gold</div><p>The site is cleared and anything it was holding walks on.</p><p class="tip">Tap again to sell</p>`}
      else if(mode==='fix'){info.innerHTML=`<h3>Repair</h3><div class="role">${G.dead?'No masons in the long night':underAttack(t)?'Not while it is being hit':'Costs '+repairCost(t)+' gold'}</div><p>${G.dead?'Nothing mends in the long night but a Bloodwell, and what a tower kills at its gate. Hob the Gravedigger can dig a fallen tower out of its grave.':'The masons will not climb a wall that is being hit. Clear the gate first, or send Hob Stonewright: he mends while he is left alone.'}</p>`}
      else if(mode==='aim'){info.innerHTML=`<h3>Aim: ${AIM[t.mode][0]}</h3><div class="role">What ${tname(t)} shoots first</div><p>${AIM[t.mode][1]} Sappers, and anything attacking the tower itself, still come before that.</p><p class="tip">Tap again for the next</p>`}
      else if(mode==='crown'){info.innerHTML=`<h3>The King's Crown</h3><div class="role">${G.crowned?'One crown a battle, and it is worn':'Costs '+CROWN.cost+' gold'}</div><p>${G.crowned?`${tname(G.crowned)} wears it. Sell or lose that tower and the crown is free again.`:`${tname(t)} would have 40% more health, 20% more damage and 10% more reach. ${CROWN_TEXT[t.type][t.br||'a']}`}</p>${G.crowned?'':'<p class="tip">Tap again to crown it</p>'}`}
      else if(mode==='perch'){info.innerHTML=`<h3>Send</h3><div class="role">Where the witch flies</div><p>Tap anywhere within ${Math.round(reach(t))} of the tower: she flies there and casts at whatever comes within ${TS(t,'wr')}. Tap the tower to call her home.</p>`}
      else if(mode==='rally'){info.innerHTML=`<h3>Rally</h3><div class="role">Where the men hold the road</div><p>Tap the road within ${TS(t,'range')} of the yard to plant the flag. The men walk to it and hold there.</p>`}
      else if(t.type==='gate'){info.innerHTML=`<h3>${tname(t)}</h3><div class="role">Level ${t.lvl}, ${t.brokeT>0?'the bar is broken':t.duckT>0?'the keeper is hiding':'open for business'}</div>${statList(t.type,l,null,t.br)}${towerNow(t)}<p class="aim">Earned ${t.earned} gold so far.</p>`}
      else{G.preview.r=reach(t);info.innerHTML=`<h3>${tname(t)}</h3><div class="role">Level ${t.lvl}, ${hpf} health</div><div class="hpbar"><i style="width:${t.hp/t.maxHp*100}%"></i></div>${statList(t.type,l,null,t.br)}${towerNow(t)}${AIMS[t.type]?`<p class="aim">Aim: ${AIM[t.mode][0]}. ${AIM[t.mode][1]}</p>`:t.type==='muster'?`<p class="aim">${t.q.troops.filter(u=>!u.dead).length} of ${t.q.troops.length} men on the road.</p>`:t.type==='farm'?`<p class="aim">Earned ${t.earned} gold so far.</p>`:''}`}
      info.hidden=false};
    const upBtn=(dx,br,key,ico)=>{const p=dx?onRing(dx<0?-124:-56):onRing(-90),b=option(p[0],p[1],ico,price(D.cost[t.lvl]),0);b.dataset.cost=D.cost[t.lvl];b.setAttribute('aria-label','Upgrade');
      b.onclick=()=>{SFX.click();if(G.pick===key){if(G.gold>=D.cost[t.lvl]){upgradeTower(t,false,br);openTower(t)}else nope(b);return}G.pick=key;mark(b);show('up',br)}};
    if(t.lvl<max){if(t.lvl===2&&D.alt){for(const q of[[-40,'a'],[40,'b']]){const br=q[1];if(formOpen(t.type,br)){upBtn(q[0],br,'up'+br,'');menu.lastChild.prepend(towerIcon(t.type,3,52,br))}
        else{const p=onRing(q[0]<0?-124:-56),b=option(p[0],p[1],ICON.lock,'Locked',0);b.classList.add('off');b.onclick=()=>{SFX.deny();G.pick=null;mark(b);info.innerHTML=`<h3>${br==='b'?ALTN(D):NM(D,2)}</h3><div class="role">Not unlocked yet</div><p>${NM(D,2)} and ${ALTN(D)}, the two final forms of the ${NM(D,0)}, unlock when you win ${formNeed(t.type)}.</p>`;info.hidden=false}}}}else upBtn(0,null,'up',ICON.up)}
    else if(!D.temp&&!t.crown&&CROWN_TEXT[t.type]){if(crownOpen()){const cb=option(0,-R,ICON.crown.replace('class="big"',''),G.crowned?'Worn':price(CROWN.cost),0);cb.setAttribute('aria-label','Crown');if(G.crowned)cb.classList.add('off');else cb.dataset.cost=CROWN.cost;
        cb.onclick=()=>{SFX.click();if(G.crowned){nope(cb);G.pick='crown';mark(cb);show('crown');return}if(G.pick==='crown'){if(crownTower(t))openTower(t);else nope(cb);return}G.pick='crown';mark(cb);show('crown')}}
      else{const cb=option(0,-R,ICON.lock,'Locked',0);cb.classList.add('off');cb.setAttribute('aria-label','Crown');cb.onclick=()=>{SFX.deny();G.pick=null;mark(cb);info.innerHTML=`<h3>The King's Crown</h3><div class="role">Not granted yet</div><p>Win ${LN(LEVELS[4])} and the King lets one tower a battle wear his crown.</p>`;info.hidden=false}}}
    const rb=option(-R,0,ICON.fix,'',.03);rb.id='optFix';rb.setAttribute('aria-label','Repair');
    rb.onclick=()=>{if(t.type==='gate'){if(mendGate(t))closeMenu();else nope(rb);return}const c=repairCost(t);if(c<=0||t.fixT>0)return;if(G.dead||underAttack(t)){nope(rb);G.pick='fix';mark(rb);show('fix');return}if(repairTower(t))closeMenu();else nope(rb)};
    const sb=option(0,R,ICON.sell,'+'+sellValue(t),.06);sb.setAttribute('aria-label','Sell');
    sb.onclick=()=>{SFX.click();if(G.pick==='sell'){sellTower(t);return}G.pick='sell';mark(sb);show('sell')};
    /* Rally and Send aim at once, with no second tap: the other buttons go so they do not cover the ground, and a small cancel stands on the side away from the road */
    const aimAt=kind=>{SFX.click();G.cast=kind;G.pick=kind;menu.innerHTML='';info.hidden=true;const r=rallyDefault(t),dx=r?t.x-r.x:0,dy=r?t.y-r.y:-1,l=Math.hypot(dx,dy)||1;
      const cb=option(Math.round(dx/l*60),Math.round(dy/l*44)-26,ICON.cancel,null,0);cb.classList.add('round','mini');cb.setAttribute('aria-label','Cancel');cb.onclick=()=>{SFX.click();closeMenu()}};
    /* the round ones: Rally or Send on the right of the ring, Aim below it (or on the right when there is nothing to send) */
    const sends=t.type==='muster'||(t.type==='loom'&&TS(t,'fly'))||t.heart;
    if(sends){const fb=option(R,0,t.type==='muster'?ICON.rally:t.heart?ICON.aim0:ICON.send,null,.09);fb.classList.add('round');fb.title=t.type==='muster'?'Rally':t.heart?(t.q.aimAt?'Free aim':'Throw here'):'Send';fb.setAttribute('aria-label',fb.title);
      fb.onclick=()=>{if(t.heart&&t.q.aimAt){SFX.click();heartFree(t);text(LT('Free aim'),t.x,t.y-t.def.top[0]-12,'#ffcf8a',15);openTower(t);return}aimAt(t.type==='muster'?'rally':t.heart?'heartaim':'perch')}}
    if(AIMS[t.type]){const ap=sends?onRing(42):[R,0],ab=option(ap[0],ap[1],ICON['aim'+t.mode],AIM[t.mode][0],.09);ab.classList.add('round');ab.setAttribute('aria-label','Aim');
      ab.onclick=()=>{SFX.click();aimNext(t);ab.innerHTML=ICON['aim'+t.mode]+`<span class="pr">${AIM[t.mode][0]}</span>`;G.pick='aim';mark(ab);show('aim')}}
    if(typeof landmarkMenu==='function'&&LM[t.type])landmarkMenu(t,{option,onRing,mark,nope,info,price,openTower});
    if(typeof worksMenu==='function'&&D.work)worksMenu(t,{option,onRing,mark,nope,info,price,openTower,menu});
    if(typeof abilMenu==='function')abilMenu(t,{option,onRing,mark,nope,info,price,openTower,menu,R});   /* abilities past level 3, beside the Crown (0505k-abil.js) */   /* a side stage's work: its power, the hall's men (0490k-works.js) */   /* talents and the power (0488-landmarks.js) */
    show();refresh()}
  function closeMenu(){if(G.cast==='rally'||G.cast==='perch'||G.cast==='heartaim')G.cast=false;G.sel=null;G.pick=null;G.preview=null;menu.hidden=true;info.hidden=true;menu.innerHTML=''}
  function refresh(){if(menu.hidden)return;for(const b of menu.children){if(b.dataset.cost)b.classList.toggle('cant',G.gold<+b.dataset.cost)}
    const rb=$('optFix');if(rb&&G.sel&&G.sel.tower&&G.sel.tower.type==='gate'){const t=G.sel.tower,pr=rb.querySelector('.pr');pr.textContent=t.brokeT>0?'10':'Standing';rb.classList.toggle('off',t.brokeT<=0);rb.classList.toggle('cant',t.brokeT>0&&G.gold<10)}
    else if(rb&&G.sel&&G.sel.tower){const c=repairCost(G.sel.tower),pr=rb.querySelector('.pr');const fx_=G.sel.tower.fixT>0,ua=c>0&&!fx_&&(G.dead||underAttack(G.sel.tower));pr.textContent=fx_?'Mending':c<=0?'Full':G.dead?'No masons':ua?'Under attack':price(c);rb.classList.toggle('off',c<=0||fx_||ua);rb.classList.toggle('cant',c>0&&!ua&&G.gold<c)}}

  /* the engine's card: what it sells and for how much, and one button. Hire arms the aim; the shot is bought when a spot inside the fan is tapped */
  function openEngine(){const E=G.engine;if(!E)return;inspect(null);closeMenu();G.sel={engine:E};G.heroSel=false;G.cast=false;placeMenu(E.x,E.y-30);
    const b=option(0,-70,'',E.reload>0?'Reloading':price(E.price),0);b.prepend(engineIcon(E.kind,52));b.dataset.cost=E.price;b.setAttribute('aria-label','Hire');if(E.reload>0)b.classList.add('off');
    b.onclick=()=>{SFX.click();if(E.reload>0||G.gold<E.price){nope(b);return}G.cast='engine';closeMenu()};
    info.innerHTML=`<h3>${engineName(E)}</h3><div class="role">${E.def.shot}: ${E.price} gold${E.hires?', hired '+E.hires+(E.hires>1?' times':' time'):''}</div><p>${engineWhat(E)}</p><p class="tip${G.gold>=E.price&&E.reload<=0?'':' no'}">${E.reload>0?'The crew is reloading':G.gold>=E.price?'Tap Hire, then a spot on the road inside its reach':'Not enough gold yet'}</p>`;info.hidden=false;refresh()}
  function sendIcon(size){const cv2=document.createElement('canvas');cv2.width=cv2.height=size*2;const c=cv2.getContext('2d');c.setTransform(2,0,0,2,size*.55,size*1.15);c.scale(size/64,size/64);(DEAD?DWITCH_FLY:WITCH_FLY)(c,1,3,0);return cv2}
  function rallyIcon(size){const cv2=document.createElement('canvas');cv2.width=cv2.height=size*2;const c=cv2.getContext('2d');c.setTransform(2,0,0,2,size*.8,size*1.6);c.scale(size/36,size/36);drawRally(c,1,'#e2c25c',false);return cv2}
  function banner(a,b){const e=$('banner');e.firstElementChild.textContent=a;e.lastElementChild.textContent=b;e.hidden=true;void e.offsetWidth;e.hidden=false;clearTimeout(bannerT);bannerT=setTimeout(()=>e.hidden=true,2600)}
  const tq=[];let tBusy=false;
  function toast(cvs,title,body,kicker){tq.push([cvs,title,body,kicker]);if(!tBusy)nextToast()}
  function nextToast(){const q=tq.shift(),box=$('toasts');if(!q){tBusy=false;return}tBusy=true;box.innerHTML='';const t=el('div','toast');t.appendChild(q[0]);
    t.appendChild(el('div','',`<b>${q[1]}</b><small>${q[3]||''}</small><span>${q[2]}</span>`));box.appendChild(t);
    setTimeout(()=>{t.classList.add('out');setTimeout(()=>{t.remove();nextToast()},360)},tq.length?4200:6500)}
  function clearToasts(){tq.length=0;$('toasts').innerHTML=''}
  function bump(id){const e=$(id);e.classList.remove('bump');void e.offsetWidth;e.classList.add('bump')}
  function hint(what,x,y,txt){const h=$('hint');hintFor=what;if(!what){h.hidden=true;return}h.textContent=txt;h.style.left=x+'px';h.style.top=y+'px';h.hidden=false}

  function nextPanel(){const who=$('nextWho');who.innerHTML='';const i=G.wave+1,n=G.waves.length;
    if(i<n){const mn=Night.isMoon(i);who.appendChild(el('span','lbl'+(mn?' moon':''),mn?(i===n-1?'Last wave, blood moon':'Blood moon next'):i===n-1?'Final wave':'Next wave'));for(const s of waveSummary(i)){const ch=el('span','chip');ch.title=EDEF(s[0]).name;ch.appendChild(enemyPortrait(s[0],34));ch.appendChild(document.createTextNode('×'+s[1]));who.appendChild(ch)}}
    else who.appendChild(el('span','lbl','No more waves. Finish them.'));cache.next=null}
  function onWave(){nextPanel();if(hintFor==='wave')hint(null)}

  function itemBar(){const box=$('items');box.innerHTML='';for(const g of GOODS){const b=el('button','item',ICON[g.id]+'<span class="n"></span>');b.id='it_'+g.id;b.title=g.name+': '+g.what;b.setAttribute('aria-label',g.name);
      b.onclick=()=>{if(G.paused||G.over)return;if(!G.sandbox&&!(Save.data.inv[g.id]>0)){nope(b);return}SFX.click();closeMenu();G.heroSel=false;
        if(g.aim){G.cast=G.cast===g.id?false:g.id}else{G.cast=false;useItem(g.id)}};box.appendChild(b)}}

  function sandboxUI(){const top=$('sbTop'),row=$('sbRow'),bar=$('sbBar'),pop=$('sbPop');top.innerHTML='';row.innerHTML='';bar.innerHTML='';pop.innerHTML='';
    /* one small button at the top; the road, weather and strength controls sit in a second row under the plaques only while it is open */
    const tg=el('button','btn sm'+(sbShow?'':' ghost'),sbShow?'Sandbox \u25B4':'Sandbox \u25BE');tg.onclick=()=>{SFX.click();sbShow=!sbShow;sandboxUI();inspect(G.inspect)};top.appendChild(tg);row.hidden=!sbShow;
    const seg=(items,now,fn)=>{const q=el('div','seg');items.forEach(([k,label])=>{const b=el('button',k===now?'on':'',label);b.onclick=()=>{SFX.click();fn(k)};q.appendChild(b)});row.appendChild(q)};
    /* the five roads, or the side stories' nine stages */
    /* which list the row shows is its own choice (sbSide, set to the stage's kind whenever a sandbox battle starts), so "Roads" works on a side stage */
    const sideRow=sbSide;
    if(sideRow)seg(SIDE.map(L=>[L.id,L.name.replace(/^The /,'').split(' ').pop()]),G.li,i=>goLater(()=>play(i,0,true,G.rule)));
    else seg(LEVELS.map((L,i)=>[i,L.name.split(' ')[1]]),G.li,i=>goLater(()=>play(i,0,true,G.rule)));
    {const b=el('button','btn sm ghost',sideRow?'Roads':'Side stories');b.onclick=()=>{SFX.click();sbSide=!sideRow;sandboxUI()};row.appendChild(b)}
    seg(VIS.map(r=>[r,r==='day'?'Day':r==='night'?'Night':ruleName('storm',G.L.theme)]),G.rule,r=>{G.rule=r;G.mod=trialMod(G.L,0,r);World.setLevel(G.L,r);sandboxUI()});
    row.appendChild(el('span','lbl','Strength'));seg([[1,'Wave 1'],[5,'5'],[10,'10']],G.wave+1,w=>{G.wave=w-1;banner('Wave '+w+' strength','Enemies you send now have the health and bite of wave '+w);sandboxUI()});
    const x=el('button','btn sm','Leave');x.onclick=()=>{SFX.click();go(select)};row.appendChild(x);
    /* two small tabs; each opens its own panel so the bar never covers the supplies */
    const tab=(k,label)=>{const b=el('button','btn sm'+(sbOpen===k?'':' ghost'),label);b.onclick=()=>{SFX.click();sbOpen=sbOpen===k?null:k;sandboxUI()};bar.appendChild(b)};
    tab('en','Send enemies');tab('sp','Spells');tab('tl','Tools');tab('kit','Towers');pop.hidden=!sbOpen;const add=(label,fn)=>{const b=el('button','btn ghost sm',label);b.onclick=fn;pop.appendChild(b);return b};
    if(sbOpen==='en'){for(const k in (DEAD?ZENEMIES:ENEMIES)){const b=el('button','sbE');b.title=EDEF(k).name;b.setAttribute('aria-label','Send a '+EDEF(k).name);b.appendChild(enemyPortrait(k,36));
        b.onclick=()=>{SFX.click();const n=EDEF(k).boss?1:sbMul;for(let i=0;i<n;i++)G.spawns.push({t:G.waveT+i*.5,type:k,p:(Math.random()*G.L.P.length)|0});G.spawns.sort((a,b)=>a.t-b.t)};pop.appendChild(b)}
      add(sbMul===1?'One at a time':'Five at a time',()=>{SFX.click();sbMul=sbMul===1?5:1;sandboxUI()});
      const wi=Math.min(G.wave,G.waves.length-1);add('Send wave '+(wi+1)+' of this road',()=>{SFX.horn();for(const g of G.waves[wi])for(let i=0;i<g[1];i++)G.spawns.push({t:G.waveT+g[3]+i*g[2],type:g[0],p:g[4],b:g[5],v:g[6]||null});G.spawns.sort((a,b)=>a.t-b.t)});if(typeof sbFoesMore==='function')sbFoesMore(add,sandboxUI)}   /* the Warchief (0505r-sitekinds.js) */
    else if(sbOpen==='sp'){/* the spells held and their rank, and Starfall's level */
      for(const s of SPELLS){const sl=G.ss.find(q=>q&&q.id===s.id),b=el('button','sbE sbS'+(sl?' on':''));b.title=SNM(s)+(sl&&sl.rank>1?' II':'');b.setAttribute('aria-label',b.title);b.innerHTML=spellArt(s.id)+(sl?`<em class="rk">${sl.rank>1?'II':'I'}</em>`:'');b.onclick=()=>{SFX.click();sbSpell(s.id);sandboxUI()};pop.appendChild(b)}
      for(let r=0;r<4;r++){const b=add('Starfall '+['I','II','III','IV'][r],()=>{SFX.click();G.starR=r;G.sp[0]=0;spellsHud();sandboxUI()});if((G.starR|0)===r)b.classList.add('on')}
      pop.appendChild(el('small','sbHint','Tap a spell: I, again for II, again to let it go (two at most). Starfall: pick its level.'))}
    else if(sbOpen==='kit'){ROLES.forEach((r,ri)=>{const k=Save.data.kit[ri],cur=k&&roleOf(k)===ri?k:r[0];add(r[2]+': '+NM(TOWERS[cur],0),()=>{SFX.click();Save.data.kit[ri]=cur===r[0]?r[1]:r[0];Save.store();applyKit();closeMenu();sandboxUI()})})}
    else if(sbOpen==='tl'){if(!isSide(G.li))add('World: '+(SBDEAD?'dead':'living'),()=>{SFX.click();SBDEAD=!SBDEAD;go(()=>play(G.li,0,true,G.rule))});if(G.dead)add('Blood moon: '+(G.sbMoon?'on':'off'),()=>{SFX.click();G.sbMoon=!G.sbMoon;G.moon=G.sbMoon;sandboxUI()});add('Clear the road',()=>{SFX.click();G.spawns.length=0;for(const e of G.enemies)kill(e,false)});add('Add 1000 gold',()=>{SFX.coin();G.gold+=1000});
      add('Hero: '+HEROES[Save.data.hero].short,()=>{SFX.click();Save.data.hero=HKEYS[(HKEYS.indexOf(Save.data.hero)+1)%HKEYS.length];if(G.hero)releaseFrom(G.hero);G.hero=makeHero(G.L,Save.data.hero);G.hero.skillCd=0;heroUI();sandboxUI()});
      add('Max all towers',()=>{SFX.upgrade();for(const t of G.towers)while(t.lvl<(t.def.max||3))upgradeTower(t,true,Math.random()<.5?'a':'b');closeMenu()});
      /* the Dunes' marksman (0489s-scenery.js): a shot now, his death, his return */
      const mq=typeof mesaOf==='function'&&mesaOf(G.L);if(mq){if(markUp()){add('Marksman: shoot now',()=>{SFX.click();const m=snipePick(G.L);if(m)KIT.snipe={m,t:1.2,T:1.2,reflex:true};else banner('Nothing in reach','Send some enemies first')});
          add('Marksman: kill him',()=>{SFX.click();markDie(mq,markSt());sandboxUI()})}else add('Marksman: bring him back',()=>{SFX.click();markBack(mq,markSt());sandboxUI()})}
      if(typeof worksSandbox==='function')worksSandbox(add,sandboxUI);if(typeof heroSandbox==='function')heroSandbox(add,sandboxUI)}}   /* the ruins and the works (0490k-works.js) */
  function heroUI(){const hb=$('heroBtn'),hs=$('heroSkill'),oc=hb.querySelector('canvas');if(oc)oc.remove();hb.hidden=hs.hidden=!G.hero;delete cache.hero;delete cache.hsk;if(G.hero){hb.prepend(heroPortrait(G.hero.kind,54));const sk=HSK(G.hero.def);hs.title=sk.name+': '+sk.text;hs.setAttribute('aria-label',sk.name)}}

  function tick(){const sb=G.sandbox;
    if(set('vGold',String(G.gold)))refresh();if(cache.boon!==(G.boonT>0)){cache.boon=G.boonT>0;$('pGold').classList.toggle('boon',G.boonT>0)}if(cache.zoom!==(CAM.z>1.02)){cache.zoom=CAM.z>1.02;$('bZoom').classList.toggle('on',cache.zoom)}
    set('vLives',String(G.lives));
    set('vWave',G.wave<0?G.waves.length+' waves ahead':'Wave '+(G.wave+1)+' of '+G.waves.length);if(cache.moon!==G.moon){cache.moon=G.moon;$('pWave').classList.toggle('moon',!!G.moon)}
    if(!sb){const b=$('bNext'),last=G.wave>=G.waves.length-1;let lbl,dis=false,pct=0;
      if(G.wave<0)lbl='Start the first wave';else if(G.spawning||last){lbl=last?'Final wave':'Wave on the road';dis=true}else{lbl='Send now  +'+Math.ceil((G.nextIn||0)*1.5);pct=G.nextIn/G.nextMax*100}
      if(cache.next!==lbl){cache.next=lbl;b.innerHTML=lbl+'<i class="bar"></i>';b.disabled=dis}
      b.lastChild.style.width=pct+'%'}
    for(let i=0;i<2;i++){const s=$('sp'+i),cd=G.sp[i],ready=cd<=0,k='sp'+i,v=ready?'r':Math.ceil(cd);
      if(cache[k]!==v){cache[k]=v;s.classList.toggle('ready',ready);s.querySelector('.secs').textContent=ready?'':Math.ceil(cd)}
      if(!ready)s.querySelector('.cd').style.setProperty('--p',(1-cd/spellCd(i))*100+'%')}
    $('sp0').classList.toggle('armed',G.cast==='star');
    const gd=G.cast&&G.cast!=='star'?GOODS.find(g=>g.id===G.cast):null,tip=$('castTip'),tx=G.cast==='engine'&&G.engine?'Pick a spot on the road inside the reach for the '+G.engine.def.shot.toLowerCase()+'. Press Esc to cancel.':G.cast==='perch'?'Tap anywhere within reach to send the witch. Press Esc to cancel.':G.cast==='rally'?'Tap the road within reach to plant the flag. Press Esc to cancel.':G.cast==='heartaim'?'Tap anywhere on the ring: the Heart throws there until you free it. Press Esc to cancel.':G.cast==='star'?'Pick a spot for Starfall. Press Esc to cancel.':(G.cast==='spA'||G.cast==='spB')?spellTip():gd?'Pick a spot for the '+gd.name+(G.cast==='camp'?', on the road':'')+'. Press Esc to cancel.':G.heroSel?'Tap the road where '+G.hero.def.short+' should stand.':'';tip.hidden=!tx;if(tx&&cache.tip!==tx){cache.tip=tx;tip.textContent=tx}
    for(const g of GOODS){const n=sb?'∞':Save.data.inv[g.id]|0,k='it'+g.id,b=$('it_'+g.id);if(cache[k]!==n){cache[k]=n;b.querySelector('.n').textContent=n;b.classList.toggle('none',n===0)}b.classList.toggle('armed',G.cast===g.id)}
    const ie=G.inspect;if(ie){if(ie.dead||!G.enemies.includes(ie))inspect(null);else{const k=Math.ceil(ie.hp);if(cache.insp!==k){cache.insp=k;$('einfo').querySelector('.hpbar i').style.width=clamp(ie.hp/ie.maxHp,0,1)*100+'%';$('einfo').querySelector('.hpt').textContent=k+' of '+Math.round(ie.maxHp)+' health'}}}
    const h=G.hero,hb=$('heroBtn');if(h){const f=h.dead?0:h.hp/h.maxHp,k=h.dead?'d'+Math.ceil(h.downT):'a'+(f*33|0);if(cache.hero!==k){cache.hero=k;hb.querySelector('i b').style.width=f*100+'%';const sc=hb.querySelector('.secs');sc.hidden=!h.dead;sc.textContent=h.dead?Math.ceil(h.downT):''}hb.classList.toggle('armed',G.heroSel);const cd=h.dead?-1:Math.ceil(h.skillCd);if(cache.hsk!==cd){cache.hsk=cd;const hs=$('heroSkill');hs.classList.toggle('ready',cd===0);hs.classList.toggle('none',cd<0);hs.querySelector('.secs').textContent=cd>0?cd:''}}
    if(G.sel&&G.sel.tower&&!G.pick&&(G.time*4|0)!==cache.selT){cache.selT=G.time*4|0;const t=G.sel.tower,i=info.querySelector('.hpbar i'),r=info.querySelector('.role');if(t.type==='gate'){r.textContent=`Level ${t.lvl}, ${t.brokeT>0?'the bar is broken':t.duckT>0?'the keeper is hiding':'open for business'}`}else if(i){i.style.width=t.hp/t.maxHp*100+'%';r.textContent=t.def.temp?`${Math.ceil(t.life)} seconds left, ${Math.round(t.hp)} of ${t.maxHp} health`:`Level ${t.lvl}, ${Math.round(t.hp)} of ${t.maxHp} health`}refresh()}
    if(!sb&&G.li===0&&G.ti===0&&!Save.data.stars[0][0]){if(!G.stats.built&&G.wave<0&&!G.sel){const p=G.plots[1],q=camS(p.x,p.y-26);hint('build',q.x,q.y,'Tap a build site to raise a tower')}
      else if(hintFor==='build')hint(null);
      if(G.stats.built&&G.wave<0&&!G.sel&&hintFor!=='wave'&&G.gold<80)hint('wave',VW-24-85*UIZ,H-36-46*UIZ,'Ready? Send the first wave')}
  }

  /* ---------- pictures that move: the Almanac's towers, enemies and heroes, the rule cards. A canvas leaves the list by leaving the page ---------- */
  /* for frame rate: a picture that only stands and breathes (each level's tower, the big portrait, a rule card) is redrawn ALMR times a second
     by graphics level (Classic 20, Medium and High 30, Ultra 60), staggered so they take turns. Only the reach strip is drawn every frame: its
     tower and men are memo pictures redrawn at the same pace, its walkers use the battle's poses (SPR_ON). A canvas scrolled out of sight is not drawn */
  const ALMR=[20,30,30,60],almGap=()=>1/ALMR[GFX.lv|0]-.001,LIVE=[];let liveT=0;
  const liveVis=typeof IntersectionObserver==='function'?new IntersectionObserver(es=>{for(const e of es)if(e.target._q)e.target._q.vis=e.isIntersecting}):null;
  function paintLive(q){q.at=liveT;const c=q.c;c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,q.w,q.size);c.globalAlpha=1;c.save();try{q.draw(c,liveT)}catch(e){console.error(e)}finally{REMAP=null;NOGLOW=false;c.restore()}GFX.live(q.cv)}
  function live(size,draw,w,every){w=w||size;const cv2=document.createElement('canvas');cv2.width=w*2;cv2.height=size*2;const q={cv:cv2,c:cv2.getContext('2d'),size,w,draw,seen:0,every:!!every,vis:true,at:0};
    cv2._q=q;if(liveVis)liveVis.observe(cv2);LIVE.push(q);paintLive(q);q.at-=Math.random()*almGap();return cv2}
  function liveFrame(dt){if(!LIVE.length)return;if(!REDUCED)liveT+=dt;const gap=almGap();for(let i=LIVE.length-1;i>=0;i--){const q=LIVE[i];if(!q.cv.isConnected){if(q.seen){LIVE.splice(i,1);if(liveVis)liveVis.unobserve(q.cv)}continue}q.seen=1;
      if(q.vis&&q.cv.offsetParent!==null&&(q.every||liveT-q.at>=gap||liveT<q.at))paintLive(q)}}
  /* o drawn by fn(x) as its own small picture: made again at the Almanac's pace, at once when key changes or force asks, and stamped on whole pixels every frame,
     so it moves smoothly and looks as drawn live. box: left, up, right, down of where the canvas's origin is now, in its units now. Turned, it is drawn live.
     The picture is drawn on the processor (willReadFrequently), as the battle's are. Returns true when it was drawn again */
  function memo(c,o,box,key,force,fn){const m=c.getTransform();if(m.b||m.c){fn(c);return true}
    const xa=-box[0]*m.a,xb=box[2]*m.a,ya=-box[1]*m.d,yb=box[3]*m.d;key+='|'+m.a.toFixed(3)+'|'+m.d.toFixed(3);let P=o._lp,re=false;
    if(!P||P.key!==key||force||liveT-P.at>=almGap()||liveT<P.at){re=true;if(!P)P=o._lp={cv:document.createElement('canvas'),at:liveT-Math.random()*almGap()};
      const L=Math.ceil(-Math.min(xa,xb))+1,T=Math.ceil(-Math.min(ya,yb))+1,w=L+Math.ceil(Math.max(xa,xb))+1,h=T+Math.ceil(Math.max(ya,yb))+1,cv2=P.cv;if(cv2.width!==w||cv2.height!==h){cv2.width=w;cv2.height=h}
      const x=cv2.getContext('2d',{willReadFrequently:true});x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.clearRect(0,0,w,h);x.lineCap=c.lineCap;x.lineJoin=c.lineJoin;x.setTransform(m.a,0,0,m.d,L,T);
      try{fn(x)}finally{REMAP=null;NOGLOW=false}if(liveT-P.at>=almGap()||liveT<P.at)P.at=liveT;P.L=L;P.T=T;P.key=key}
    c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(P.cv,Math.round(m.e)-P.L,Math.round(m.f)-P.T);c.restore();return re}

  /* ---------- screens ---------- */
  function show(id){for(const s of['sTitle','sSelect','sStage','sShop','sBook','sPause','sEnd','sIntro','sSplash','sRev','sDawn','sTest','sWar'])$(s).hidden=s!==id;$('stoneNote').hidden=true}
  function title(){G.mode='title';hud.hidden=true;demoSetup();show('sTitle');Music.start('main');const bw=$('bWorld');bw.hidden=Save.data.dead!==2;bw.textContent=DEAD?'Back to the morning':'Back into the night';bw.closest('.row').classList.toggle('two',!bw.hidden)}
  /* held: this road has been won in the world being shown */
  const held=i=>DEAD?Save.data.dstars[i]>0:Save.data.stars[i][0]>0,open=i=>i===0||held(i-1)||held(i);
  function balances(a,b){$(a).innerHTML=ICON.starOn.replace('<svg','<svg class="ic"')+`<span>${Save.free()} of ${Save.earned()}</span>`;$(b).innerHTML=ICON.gem.replace('<svg','<svg class="ic"')+`<span>${Save.data.gems}</span>`}

  /* ---------- the map: the ground is painted once; water, trees, the castle, the mountain, the weather and whoever is on the road are drawn live so it never sits still ---------- */
  /* the map itself (painting, drawing, the view, the stops' places) is in 0499-map.js (WMAP) */

  function select(){return UI.select.apply(UI,arguments)}   /* the map, however it is reached, through UI.select: the hero card and the War Room's dot wrap it */
  function select0(){G.mode='select';hud.hidden=true;if(!G.demo||(G.dead!==deadWorld()&&!G.L.side)||(deadWorld()&&G.L.side))demoSetup();show('sSelect');WMAP.ready();WMAP.home();balances('balStars','balGems');Music.start('map');
    $('bSand').hidden=!(Save.allClear()||Save.data.sb||(typeof HFDEV!=='undefined'&&HFDEV.on()));$('bTest').hidden=!(typeof HFDEV!=='undefined'&&HFDEV.on());   /* the Test panel and its button: developer builds only */
    const box=$('nodes');box.innerHTML='';let nextSet=false;
    LEVELS.forEach((L,i)=>{const op=open(i),sum=DEAD?Save.data.dstars[i]+Save.data.dstars2[i]:Save.data.stars[i].reduce((a,b)=>a+b,0),b=el('button','node'+(op?'':' locked')+(held(i)?' held':''),`<span class="tag"><em>${['I','II','III','IV','V'][i]}</em>${LN(L)}<small>${op?sum+(DEAD?' of 6 stars':' of 12 stars'):'Win '+LN(LEVELS[i-1])+' first'}</small></span>`);
      b.style.left=NODES[i][0]+'px';b.style.top=NODES[i][1]+'px';b.setAttribute('aria-label',LN(L));if(op&&!held(i)&&!nextSet){b.classList.add('beckon');nextSet=true}
      b.onclick=()=>{if(!op){nope(b);return}SFX.click();stage(i)};box.appendChild(b)});
    /* the side stories' stops (0490-side.js): a story's first stop plays its pictures the first time */
    for(const d of sideNodes()){const L=SIDE_BY[d.id],op=sideOpen(d.id),st=starsOf(d.id),sum=st.reduce((a,b)=>a+b,0),prev=L.n?SIDE_BY[L.arc.stages[L.n-1]]:null,
        b=el('button','node side'+(op?'':' locked')+(st[0]>0?' held':''),`<span class="tag"><em>${L.arc.short}</em>${LN(L)}<small>${op?sum+' of '+(L.trials.length*3)+' stars':'Win '+LN(prev)+' first'}</small></span>`);
      b.setAttribute('aria-label',LN(L));b.onclick=()=>{if(!op){nope(b);return}SFX.click();if(L.n===0&&!Save.data.sideSeen[L.arc.id])go(()=>sideStory(L.arc.id));else stage(d.id)};box.appendChild(b)}
    WMAP.place()}
  /* a side story's three pictures, then its first stage's sheet */
  function sideStory(id,test){const a=ARCS.find(x=>x.id===id),ART=(typeof SIDE_STORY_ART!=='undefined'&&SIDE_STORY_ART[id])||{scenes:[0,1,2].map(()=>c=>{c.fillStyle='#120c18';c.fillRect(0,0,W,H)})};
    tale(a.story.map(cap=>({d:8.5,cap})),ART,(test?'sidet:':'side:')+id)}
  function thumb(i,target){const L=LVL(i),key=(DEAD?'d':'l')+i;prepLevel(L);if(!thumbs[key]){const cv2=document.createElement('canvas');cv2.width=600;cv2.height=338;const x=cv2.getContext('2d'),fw=L.fw||W,fh=L.fh||H,ts=Math.max(600/fw,338/fh);x.translate((600-fw*ts)/2,(338-fh*ts)/2);x.scale(ts,ts);withField(L,()=>paintBackground(x,L));
      for(const d of L.decor.slice().sort((a,b)=>a.y-b.y)){x.save();x.translate(d.x,d.y);x.scale(d.flip?-d.s:d.s,d.s);decFn(d)(x);x.restore()}thumbs[key]=cv2}
    const t=target.getContext('2d');t.clearRect(0,0,600,338);t.drawImage(thumbs[key],0,0)}
  function stage(i){const L=LVL(i),st=starsOf(i);$('sStage').hidden=false;thumb(i,$('stageCv'));$('stageH').textContent=LN(L);$('stageP').textContent=LB(L);
    $('stageM').textContent=`${(DEAD?L.dwaves:L.waves).length} waves, ${roadsIn(L)}. ${LF(L)[0]}: ${LF(L)[1]}`;
    if(!heroOpen(Save.data.hero))Save.data.hero='warden';
    const pk=$('pick'),H0=HEROES[Save.data.hero],hb=el('div','pk'),db=el('div','pk'),sg=el('div','seg');pk.innerHTML='';hb.appendChild(el('span','lbl','Hero'));
    const hx=el('span','hx',`<b>${H0.name}</b>${H0.title}`);
    for(const k of HKEYS){const ok=heroOpen(k),b=el('button','hp'+(Save.data.hero===k?' on':'')+(ok?'':' lk'));b.appendChild(heroPortrait(k,52));b.title=ok?HEROES[k].name:'Locked';b.setAttribute('aria-label',HEROES[k].name+(ok?'':', locked'));
      b.onclick=()=>{if(!ok){nope(b);hx.innerHTML=`<b>${HEROES[k].name}</b>Win ${heroNeed(k)} to unlock`;return}SFX.click();Save.data.hero=k;Save.store();stage(i)};hb.appendChild(b)}
    hb.appendChild(hx);pk.appendChild(hb);db.appendChild(el('span','lbl','Difficulty'));
    DIFFS.forEach((d,n)=>{const b=el('button',n===Save.data.diff?'on':'',d.name);b.onclick=()=>{SFX.click();Save.data.diff=n;Save.store();stage(i)};sg.appendChild(b)});db.appendChild(sg);db.appendChild(el('span','hx',DIFFS[Save.data.diff].text));pk.appendChild(db);
    /* the kit: one tower of each pair. Tap a pair to equip its other tower; a twin not yet won shows dark */
    applyKit();let pk2=$('pick2');if(!pk2){pk2=el('div','pick');pk2.id='pick2';pk.parentNode.insertBefore(pk2,pk.nextSibling)}pk2.innerHTML='';const kb=el('div','pk kit');kb.appendChild(el('span','lbl','Towers'));const kx=el('span','hx','Tap a pair to equip its other tower.');
    ROLES.forEach((r,ri)=>{const cur=ORDER[ri],b=el('button','tw');b.setAttribute('aria-label',r[2]);for(const k of r.slice(0,2)){const w=el('span','ti'+(k===cur?' on':'')+(twinOpen(k)?'':' lk'));w.appendChild(towerIcon(k,1,40));w.title=NM(TOWERS[k],0);b.appendChild(w)}
      b.onclick=()=>{const other=cur===r[0]?r[1]:r[0];if(!twinOpen(other)){nope(b);kx.innerHTML=`<b>${NM(TOWERS[other],0)}</b>Win ${LN(LEVELS[TWIN_ROAD[other]])} at night to unlock`;return}SFX.click();Save.data.kit[ri]=other;Save.store();stage(i)};kb.appendChild(b)});
    kb.appendChild(kx);pk2.appendChild(kb);pk2.hidden=false;window.__stageAgain=()=>stage(i);window.__stageI=i;if(typeof loadout==='function')loadout(pk,pk2);   /* Hero, Towers, Spells in one box (0487-spells.js) */
    const box=$('trials');box.innerHTML='';
    /* the dead road has two trials, the long night and the red vigil (every wave a blood moon, open once the long night is won here), and beside
       them the long night's three rules, not as cards (they would read as more stages) */
    if(DEAD){const n=L.dwaves.length,last=i===LEVELS.length-1,op2=Save.data.dstars[i]>0,crown=v=>v?ICON.crown.replace('class="big"','class="crown"'):'';
      const b=el('button','trial night',`${ICON.moon}<b>The long night</b><ul><li>${n} waves, ${n/3|0} of them under a blood moon</li><li>${last?'Gorrath comes down with the last one':'The fallen get up. Bring fire'}</li></ul><span class="stars">${stars(Save.data.dstars[i])}</span>${crown(Save.data.dleg[i])}`);
      b.onclick=()=>{SFX.start();go(()=>play(i,0))};box.appendChild(b);
      const b2=el('button','trial night vigil'+(op2?'':' locked'),`${ICON.moon}<b>The red vigil</b><ul>${op2?`<li>${n} waves, every one under a blood moon</li><li>${last?'Gorrath comes down with the last one':'Everything that falls gets up, and graves open by the road'}</li>`:'<li>Win the long night on this road to unlock.</li>'}</ul><span class="stars">${stars(Save.data.dstars2[i])}</span>${crown(Save.data.dleg2[i])}`);
      b2.onclick=()=>{if(!op2){nope(b2);return}SFX.start();go(()=>play(i,1))};box.appendChild(b2);
      const rl=el('div','nrules','<h4>The rules of the long night</h4>');for(const r of NRULES.slice(0,3)){const d=el('div','nr',`<div><b>${r.name}</b><p>${r.short}</p></div>`);d.prepend(ruleIcon(r.id,44));rl.appendChild(d)}box.appendChild(rl);return}
    L.trials.forEach((tr,j)=>{const op=j===0||st[0]>0,b=el('button','trial'+(op?'':' locked'),`${ICON[j===3?'crown':tr.vis]}<b>${tr.name||ruleName(tr.vis,L.theme)}</b><ul>${op?trialLines(L,j).map(x=>'<li>'+x+'</li>').join(''):'<li>Win this road on a clear day to unlock.</li>'}</ul><span class="stars">${stars(st[j])}</span>${legendOf(i)[j]?ICON.crown.replace('class="big"','class="crown"'):''}`);
      b.onclick=()=>{if(!op){nope(b);return}SFX.start();go(()=>play(i,j),!Save.data.dead&&OMENS[i]?pick(OMENS[i]):null)};box.appendChild(b)})}

  /* the favor tree */
  function shop(sel){show('sShop');balances('shopStars','shopGems');meritPlaque('shopStars');if(sel)cache.node=sel;sel=cache.node||'b1';const tree=$('tree'),gd=$('goods'),free=Save.merit(),up=Save.data.up;tree.innerHTML='';gd.innerHTML='';
    const node=(col,id,name,t)=>{const own=!!up[id],need=perkNeed(id),can=!own&&!perkSealed(id)&&(!need||up[need]),w=el('div','tw'),b=el('button','tn'+(own?' own':can?' can':'')+(id===sel?' sel':''),ROMAN[t]);b.setAttribute('aria-label',DWT(name));b.onclick=()=>{SFX.click();shop(id)};w.appendChild(b);w.appendChild(el('span','',DWT(name)));col.appendChild(w)};
    for(const br of TREE){const col=el('div','brc'),hd=el('div','hd');
      if(TOWERS[br.icon])hd.appendChild(towerIcon(br.icon,2,56));else if(br.icon==='hero')hd.appendChild(heroPortrait(Save.data.hero,56));else hd.innerHTML=$(br.icon).querySelector('svg').outerHTML;
      col.appendChild(hd);col.appendChild(el('div','bn',DWT(br.name)));node(col,br.id+'1',br.root[0],0);
      /* the fork: brass to the sworn path, chain to the other */
      const a2=!!(up[br.id+'2']),b2=!!(up[br.id+'4']),fk=el('div','fork');fk.innerHTML=`<svg viewBox="0 0 120 26"><path d="M60 0C60 14 30 8 30 26" fill="none" stroke="${a2?'#c9a24a':b2?'#474e7c':'#8e94b8'}" stroke-width="4"${b2?' stroke-dasharray="4 4"':''}/><path d="M60 0C60 14 90 8 90 26" fill="none" stroke="${b2?'#c9a24a':a2?'#474e7c':'#8e94b8'}" stroke-width="4"${a2?' stroke-dasharray="4 4"':''}/></svg>`;col.appendChild(fk);
      const ps=el('div','paths');br.paths.forEach((p,i)=>{const first=br.id+(i?'4':'2'),sealed=perkSealed(first),sworn=!!up[first],pc=el('div','pth'+(sealed?' sealed':sworn?' sworn':''));pc.appendChild(el('div','pn',DWT(p.name)+(sealed?'<small>sealed</small>':sworn?'<small>sworn</small>':'<small>&nbsp;</small>')));p.n.forEach((n,j)=>node(pc,br.id+(i?4+j:2+j),n[0],j+1));ps.appendChild(pc)});col.appendChild(ps);
      tree.appendChild(col)}
    const br=TREE.find(b=>b.id===sel[0]),t=perkTier(sel),n=perkName(sel),own=!!up[sel],need=perkNeed(sel),sealed=perkSealed(sel),pre=!need||up[need],cost=COST[t],path=t>1?br.paths[t<=3?0:1]:null,ni=$('nodeInfo');ni.innerHTML='';
    ni.appendChild(el('div','t',DWT(`<b>${n[0]}</b>${path?`<em>${path.name}: ${path.creed}</em>`:''}${n[1]}${own?'':sealed?' The '+br.name+' banner is sworn to the other path. Take the branch back to switch.':pre?'':' Needs '+perkName(need)[0]+' first.'}`)));
    const b=el('button','btn',own?'Granted':meritCost(cost));b.disabled=own||!pre||sealed||free<cost;b.onclick=()=>{up[sel]=1;Save.store();SFX.upgrade();shop()};ni.appendChild(b);
    if(Save.spentOn(br.id)){const rb=el('button','btn ghost sm','Take back the '+DWT(br.name)+' banner');rb.onclick=()=>{SFX.click();Save.refund(br.id);shop()};ni.appendChild(rb)}
    $('bRefund').disabled=!Save.mspent();
    for(const g of GOODS){const row=el('div','good');row.appendChild(el('div','ico',ICON[g.id]));row.appendChild(el('div','t',`<b>${g.name}</b>${g.what} <em>You have ${Save.data.inv[g.id]|0}.</em>`));
      const bb=el('button','btn',cur('gem',g.price));bb.style.minWidth='90px';bb.disabled=Save.data.gems<g.price;bb.onclick=()=>{Save.data.gems-=g.price;Save.data.inv[g.id]=(Save.data.inv[g.id]|0)+1;Save.store();SFX.coin();shop()};row.appendChild(bb);gd.appendChild(row)}
    gd.appendChild(el('p','lead','Supplies sit beside your spells in battle. Each use spends one, win or lose.'))}

  const spRoad=k=>LEVELS.findIndex(L=>L.special&&L.special[2]===k);
  /* what the Almanac will show: the five towers always, a road tower once its road is open, a hero once unlocked, an enemy once it has come down the road in this world */
  const known=k=>SPELL_BY[k]?spellOpenOut(SPELL_BY[k]):TOWERS[k]?(isTwin(k)?twinOpen(k):TOWER_KEYS.includes(k)||(r=>r<0||open(r))(spRoad(k))):HEROES[k]?heroOpen(k):NRULES.some(r=>r.id===k)?true:!!Save.data.seen[(DEAD?'z':'')+k];
  /* the reach map: a strip of road to one scale for every tower (300 of reach fills it), with the tower at work on it: walkers come in with real
     health and speed, and the tower aims, shoots, slows, freezes or holds them as on the road, with its real damage and reload. Every level's
     reach is an arc in its colour; the level on show (demo, changed by tapping a column) is drawn solid and fires. Null for a tower that reaches nothing */
  const LVCOL=['#f1e8d2','#ffd24d','#ff9d3c','#8fd6ff'];
  function reachMap(sel,demo){const D=TOWERS[sel],max=D.max||3,ls=[];for(let l=0;l<max;l++)ls.push([l,'a']);if(D.alt)ls.push([2,'b']);
    const rows=ls.map(q=>{if(q[0]===2&&D.alt&&!formOpen(sel,q[1]))return null;const m=measures(sel,q[0],q[1]),rc=m.find(x=>x.k==='reach');return rc?{l:q[0],br:q[1],col:LVCOL[q[1]==='b'?3:q[0]],r:rc.eff}:null}).filter(Boolean);if(!rows.length)return null;
    const Wm=392,Hm=108,X0=34,Y0=76,far=Math.max(...rows.map(q=>q.r)),K=(Wm-X0-10)/Math.max(300,far),top=D.top[0],tz=Math.min(.62,50/top),oy=Y0+3-top*tz*.7;
    const S={es:[],ps:[],fx:[],last:null,spawn:.4,cd:0,fire:0,aim:.15,shots:0,beam:null,q:{spin:0,bite:0,lift:1,slam:0}};
    const v=k=>statOf(sel,demo.l,demo.br,k),row=()=>rows.find(q=>q.l===demo.l&&q.br===demo.br)||rows[0];
    const puff=(x,y,col)=>S.fx.push({k:'puff',x,y,t:0,life:.5,col}),burst=(x,y,col)=>S.fx.push({k:'hit',x,y,t:0,life:.18,col});
    const hurt=(e,n,col)=>{e.hp-=n;e.hit=.15;burst(e.x,Y0-8,col||'#fff')};
    const near=e=>e.x>=X0-4&&Math.abs(e.x-X0)<=row().r*K;
    /* who walks in: as tough as the level on show can handle in about half the time it takes to cross its reach, so a strong tower is seen at work and not
       only killing on sight. A Gnawling, a Skirmisher or a Brute by how tough, never weaker than the level calls for */
    const FOES=[['gnaw',58,46],['skirm',85,40],['brute',340,27]];
    function foe(){if(sel==='hook')return{k:'bat',spd:60,hp:[90,170,300][Math.min(2,demo.l)]};   /* the Harpoon post's strip: Gloomwings (0490q-hook.js) */
      const hold=sel==='bastion'||sel==='stake'||sel==='muster',m=measures(sel,demo.l,demo.br).find(x=>x.k==='hit'),dps=m?m.eff:0,R=row().r;
      let hp=Math.max([58,120,300][demo.br==='b'?2:Math.min(2,demo.l)],dps*(hold?4:(R+20)/40)*.45),k=hp<110?0:hp<260?1:2;if(!hold)hp=Math.max(hp,dps*(R+20)/FOES[k][2]*.45);
      return{k:FOES[k][0],spd:FOES[k][2],hp:Math.round(Math.min(hp,3000))}}
    /* the Muster yard: its men march from the gate to the flag on the road, each holds the walker in front of him (a knight holds two) and they
       trade blows; a fallen man is mustered again after its time. The Hound kennel's hounds run at whoever nears the flag and hold them there.
       Knights charge every 10 s. No ring: what hits is the men */
    function muster(dt,rx){const F=X0+rx*.72,n=v('troops'),hd=!!v('hound'),bw=!!v('bow'),blk=v('tblock')||1,key=demo.l+demo.br,kind=hd?'hound':bw?'ranger':TROOP_KIND[demo.l];
      if(S.mk!==key){S.mk=key;S.men=[];for(let i=0;i<n;i++)S.men.push({i,x:X0+6,y:Y0+(i%2?2.5:-1.5),hp:0,max:1,cd:rand(.4),atk:0,down:.35*i+.2,dead:true,foes:[],walk:rand(TAU),face:1,fall:0});for(const e of S.es){e.held=null;e.stop=false}}
      const hp=v('thp')*(1+.15*perk('b1')),post=i=>hd?F-6+((i*7)%5-2)*9:F+[0,-11,11,-22,22,-33,33][i%7];
      for(const m of S.men){m.atk=Math.max(0,m.atk-dt);if(m.fall>0)m.fall-=dt;m.foes=m.foes.filter(e=>!e.dead&&e.held===m);
        if(m.dead){m.down-=dt;if(m.down<=0){m.dead=false;m.hp=m.max=hp;m.x=X0+6;S.fire=1}continue}
        if(bw&&Math.abs(post(m.i)-m.x)<=1.5){/* a ranger at his post shoots: whoever he holds, else the first walker within his bow's reach; every volley seconds they all loose at once */
          const Sh=m.shot||(m.shot={aim:0,draw:0,shot:0,volley:false});Sh.shot=Math.max(0,Sh.shot-dt*4);m.cd-=dt;Sh.volley=S.volT!=null&&S.volT<.6;
          const tg=m.foes[0]||S.es.find(e=>!e.dead&&e.x>m.x-4&&e.x<m.x+v('brange')*K);
          if(tg){Sh.aim=lerp(Sh.aim,-Math.min(.5,9/(Math.abs(tg.x-m.x)+6)),Math.min(1,dt*10));Sh.draw=Sh.volley?Math.min(1,Sh.draw+dt*3):clamp(1-m.cd/.5,0,1);
            if(m.cd<=0&&!Sh.volley){m.cd=v('trate');Sh.shot=1;Sh.draw=0;S.ps.push({k:'arrow',x0:m.x+5,y0:Y0-13,tgt:tg,t:0,dur:Math.max(.12,Math.abs(tg.x-m.x)/(420*K)),dmg:v('tdmg'),crit:false,ph:0})}}
          else{Sh.draw=Math.max(0,Sh.draw-dt*3);if(m.cd<.35)m.cd=.35}}
        if(m.foes.length&&bw)continue;
        if(m.foes.length){const e=m.foes[0];m.face=e.x>=m.x?1:-1;m.cd-=dt;if(m.cd<=0){m.cd=v('trate');m.atk=.3;hurt(e,v('tdmg'),'#ffe08a')}continue}
        let tg=null;
        if(hd){let best=1e9;for(const e of S.es)if(!e.dead&&!e.held&&e.x<F+70&&e.x>X0+8&&!S.men.some(o=>o!==m&&o.hunt===e)&&e.x<best){best=e.x;tg=e}m.hunt=tg}
        const gx=tg?tg.x-7:post(m.i),dx=gx-m.x,s=v('tspd')*K*.62*dt;
        if(tg&&Math.abs(dx)<3){tg.held=m;tg.stop=true;m.foes.push(tg);m.hunt=null;m.atk=.3;continue}
        if(Math.abs(dx)>1){m.x+=Math.sign(dx)*Math.min(s,Math.abs(dx));m.walk+=s*.25;m.face=dx>0?1:-1;continue}
        m.face=1;if(!hd)for(const e of S.es)if(!e.dead&&!e.held&&e.x>=m.x&&e.x<m.x+13&&m.foes.length<blk){e.held=m;e.stop=true;m.foes.push(e)}}
      /* the walkers: held ones stand at their man and swing at him, the rest walk on by */
      for(const e of S.es){const m=e.held;if(m&&(m.dead||!m.foes.includes(e))){e.held=null;e.stop=false}
        if(e.held){const k=e.held.foes.indexOf(e);e.x=Math.max(e.x-e.spd*K*dt,e.held.x+9+k*7);e.stop=e.x<=e.held.x+9.5+k*7;if(e.stop){e.atk=(e.atk+dt*1.6)%1;e.hcd=(e.hcd==null?.5:e.hcd)-dt;
            if(e.hcd<=0){const E=ENEMIES[e.k];e.hcd=E.rate||1.2;const M=e.held;M.hp-=(E.dmg||8)*(1-v('tarmor'));burst(M.x,Y0-12,'#fff');if(M.hp<=0){M.dead=true;M.down=v('resp');M.fall=.6;M.fx=M.x;puff(M.x,Y0-6,'120,100,80');for(const o of M.foes){o.held=null;o.stop=false}M.foes=[]}}}}
        else{e.stop=false;e.x-=e.spd*K*dt*(e.frz>0?0:1)}}
      const vl=v('volley');if(vl&&bw){S.volT=(S.volT==null?vl:S.volT)-dt;if(S.volT<=0){let n=0;const used=[];for(const m of S.men){if(m.dead||!m.shot)continue;const tg=m.foes[0]||S.es.find(e=>!e.dead&&!used.includes(e)&&e.x>m.x-4&&e.x<m.x+v('brange')*K)||S.es.find(e=>!e.dead&&e.x>m.x-4&&e.x<m.x+v('brange')*K);if(!tg)continue;used.push(tg);m.shot.shot=1;m.shot.draw=0;m.shot.volley=false;m.cd=Math.max(m.cd,v('trate')*.6);n++;
          S.ps.push({k:'arrow',x0:m.x+5,y0:Y0-13,tgt:tg,t:0,dur:Math.max(.12,Math.abs(tg.x-m.x)/(420*K)),dmg:v('tdmg')*2,crit:true,quiet:true,ph:0})}if(n){S.volT=vl;S.fire=1;S.fx.push({k:'txt',x:F,y:Y0-30,s:'Volley',t:0,life:.7})}else S.volT=.3}}else S.volT=null;
      const ch=v('charge');if(ch){S.chT=(S.chT==null?ch:S.chT)-dt;if(S.chT<=0){const hit=S.es.filter(e=>Math.abs(e.x-F)<44);if(hit.length){S.chT=ch;for(const e of hit){if(e.held){const M=e.held;M.foes=M.foes.filter(o=>o!==e)}e.held=null;e.stop=false;e.x+=30*K;e.toss=.42}for(const m of S.men)if(!m.dead)m.atk=.34;S.fx.push({k:'ring',x:F,y:Y0,r:46,t:0,life:.4,col:'255,224,138'});S.fx.push({k:'txt',x:F,y:Y0-30,s:'Charge',t:0,life:.7})}else S.chT=.3}}}
    function drawMen(c,t,rx){const F=X0+rx*.72,ART=DEAD?DTROOP_ART:TROOP_ART;c.save();c.translate(F-27,Y0+2);c.scale(.5,.5);drawRally(c,t,rallyCol({lvl:demo.l+1,br:demo.br}),false);c.restore();
      for(const m of S.men){if(m.dead&&!(m.fall>0))continue;const fall=m.dead?1-m.fall/.6:0,kind=v('hound')?'hound':v('bow')?'ranger':TROOP_KIND[demo.l];c.save();c.translate(m.dead?m.fx:m.x,m.y);
        c.fillStyle='rgba(20,20,45,.3)';ell(c,0,1,kind==='hound'?6:4.5,2);c.fill();if(fall>0){c.globalAlpha=1-fall*fall;c.rotate(-m.face*fall*1.4)}c.scale(m.face*.43,.43);
        const wk=m.dead?0:Math.abs(m.x-F)>1.5&&!m.foes.length?m.walk:0,ak=m.atk>0?1-m.atk/.3:0,draw=x=>ART[kind](x,wk,ak,t+m.i,m.shot||null);if(fall>0)draw(c);else memo(c,m,[92,116,92,31],kind+(DEAD?'d':'l'),m.atk>.29||!!(m.shot&&m.shot.shot>.9),draw);c.restore();
        if(!m.dead&&m.hp<m.max){c.fillStyle='#0f1227';rr(c,m.x-7,Y0-27,14,3,1.2);c.fill();c.fillStyle='#8fd6ff';rr(c,m.x-7,Y0-27,14*Math.max(0,m.hp/m.max),3,1.2);c.fill()}}}
    function step(dt){const R=row(),rx=R.r*K,hold=sel==='bastion'||sel==='stake'||sel==='muster';S.fire=Math.max(0,S.fire-dt*4);if(S.gq)for(let i=0;i<6;i++)S.gq.ph[i]=Math.min(1,S.gq.ph[i]+dt/v('rate'));S.cd-=dt;
      S.spawn-=dt;if(S.spawn<=0&&S.es.length<7){const f=foe();S.spawn=(1.7+Math.random()*1.1)*(f.k==='brute'?1.5:1);S.es.push({x:Wm+16,hp:f.hp,max:f.hp,k:f.k,spd:f.spd,toss:0,hit:0,slow:0,slowF:0,frz:0,stop:false,atk:0,ph:Math.random()*9})}
      S.es.sort((a,b)=>a.x-b.x);
      if(sel==='muster')muster(dt,rx);
      else if(hold){const gate=X0+rx,n=v('block');S.es.forEach((e,i)=>{const want=i<n?gate+i*7:gate+n*7+14+(i-n)*12;if(e.x<=want+.5){e.x=want;e.stop=true;e.atk=(e.atk+dt*2.2)%1}else{e.stop=false;e.x=Math.max(want,e.x-e.spd*K*dt)}});
        const held=S.es.slice(0,n).filter(e=>e.stop);if(held.length&&S.cd<=0){S.cd=v('rate');S.fire=1;for(const e of held)hurt(e,v('dmg'),'#ffe08a');S.fx.push({k:'ring',x:X0,y:Y0,r:rx,t:0,life:.4,col:'255,224,138'})}}
      else{for(const e of S.es){e.slow-=dt;e.frz-=dt;let sp=e.spd*K;if(e.slow>0)sp*=1-e.slowF;if(e.frz>0)sp=0;e.x-=sp*dt}
        const inR=S.es.filter(near),tg=inR[0];S.beam=null;
        if(sel==='obelisk'){if(tg){S.beam=tg;S.fire=1;tg.hp-=v('dmg')*dt;if(Math.random()<dt*6)burst(tg.x,Y0-8,'#ffd24d')}}
        else if(sel==='lantern'){S.lit=lerp(S.lit||0,inR.length?1:0,Math.min(1,dt*1.6));S.fire=Math.max(S.fire,S.lit*.6);for(const e of inR){e.slow=.1;e.slowF=.35;e.hp-=v('dmg')/v('rate')*dt;if(Math.random()<dt*5)burst(e.x+rand(-5,5),Y0-rand(2,14),'#b6f28a')}}
        else if(sel==='flail'){const Q=S.q;Q.spin+=dt*(Q.bite>0?4+Q.bite*14:2.2);Q.bite=Math.max(0,Q.bite-dt*1.8);Q.slam=Math.max(0,Q.slam-dt*1.5);
          if(v('crush')){if(crushMove(Q,dt,S.cd>0?clamp(1-S.cd/v('rate'),0,1):1)){S.fire=1;Q.slam=1;for(const e of S.es.filter(near)){hurt(e,v('dmg'),'#fff');e.frz=Math.max(e.frz,v('stun'));e.toss=.3}S.fx.push({k:'ring',x:X0,y:Y0,r:rx,t:0,life:.45,col:'255,240,210'})}else if(inR.length&&S.cd<=0&&!(Q.drop>0)){S.cd=v('rate');Q.from=Q.lift;Q.drop=1}}
          else if(tg&&S.cd<=0){S.cd=v('rate');S.fire=1;Q.bite=1;const far_=inR[inR.length-1].x;S.fx.push({k:'crack',x0:X0+4,x1:Math.min(Wm+8,Math.max(far_+40*K,X0+v('len')*.5*K)),front:X0+4,t:0,life:1.3+v('burn')*.6,hot:v('burn')>0,hit:[],sp:[],next:X0+14,seed:Math.random()*99,dmg:v('dmg'),stun:v('stun')});
            /* the ground heaves at the rig's foot too: whatever stands at it is hit */
            S.fx.push({k:'ring',x:X0,y:Y0,r:60*K,t:0,life:.35,col:'215,195,160'});for(const e of S.es)if(!e.dead&&Math.abs(e.x-X0)<60*K){hurt(e,v('dmg'),'#fff');e.toss=.42;S.fx[S.fx.length-2].hit.push(e)}}}
        else if(sel==='loom'&&demo.br==='b'){S.hex=null;if(tg&&S.cd<=0){S.cd=v('rate');S.fire=1;S.ps.push({k:'potion',x0:X0+9.9*tz,y0:Y0+3-114.7*tz,tgt:tg,t:0,dur:.5,dmg:v('dmg'),spin:Math.random()*6})}}
        else if(sel==='loom'){if(S.hex&&S.hex!==tg&&demo.br!=='b')S.hex.thr=0;S.hex=tg||null;if(tg&&S.cd<=0){S.cd=v('rate');S.fire=1;const th=Math.min(8,tg.thr||0);hurt(tg,v('dmg')*(1+v('ramp')*th),'#e6c8ff');tg.thr=Math.min(8,th+1);
            if(tg.thr>=8&&demo.l===2){tg.thr=0;if(demo.br==='b'){tg.frz=1.5;tg.toad=1.5}else{S.fx.push({k:'zap',x:tg.x,t:0,life:.4});for(const e of S.es)if(Math.abs(e.x-tg.x)<=80*K)hurt(e,180,'#d9b8ff')}}}}
        else if(sel==='hook'){const Q=S.hq||(S.hq={hs:[]}),net=v('net'),m=hookMouthArt(demo.l+1,demo.br==='b',-1.2,{});for(const e of S.es){e.pin=Math.max(0,(e.pin||0)-dt);e.lift=lerp(e.lift==null?40:e.lift,e.pin>0?6:40,Math.min(1,dt*(e.pin>0?9:2.5)))}
          const g=inR.filter(e=>!(e.pin>0))[0];if(g&&S.cd<=0){S.cd=v('rate');S.fire=1;S.shots++;Q.hs.push({x0:X0+m.x*tz,y0:Y0+3+m.y*tz,tgt:g,t:0,dur:.35,net})}
          for(let i=Q.hs.length-1;i>=0;i--){const h=Q.hs[i];h.t+=dt;if(h.t>=h.dur){Q.hs.splice(i,1);for(const e of net?S.es.filter(e=>Math.abs(e.x-h.tgt.x)<=net*K):[h.tgt]){if(e.dead)continue;hurt(e,v('dmg'),'#dfe5ee');e.pin=v('pin');e.slow=v('pin');e.slowF=.5}}}}
        else if(sel==='drum'){S.beat=(S.beat||0)-dt;if(S.beat<=0){S.beat=2.5;S.fire=1;S.fx.push({k:'ring',x:X0,y:Y0,r:rx,t:0,life:.8,col:'255,224,138'})}}
        else if(tg&&S.cd<=0){S.cd=v('rate');S.fire=1;S.shots++;
          if(sel==='roost'||sel==='hide'){const hk=sel==='roost'&&demo.l===2&&demo.br!=='b',n=demo.l===2&&demo.br==='b'?4:demo.l>=1&&!hk?2:1,pr=hk&&S.hk&&S.hk.prey,tgs=demo.br==='b'?inR.slice(0,4):[pr&&!pr.dead&&near(pr)?pr:tg];for(let i=0;i<n;i++){const e=tgs[i%tgs.length],crit=hk&&e.hawk>0;S.ps.push({k:'arrow',x0:X0+6,y0:oy,tgt:e,t:0,dur:Math.max(.18,Math.abs(e.x-X0)/(380*K)),dmg:v('dmg')*(crit?HAWK.dbl:1),crit,quiet:true,ph:i})}}
          else if(sel==='gallery'&&v('pierce')){S.ps.push({k:'pbolt',x0:X0+8,x1:X0+(R.r+70)*K,t:0,dur:.32,dmg:v('dmg'),hit:[]})}
          else if(sel==='gallery'){const G2=S.gq||(S.gq={ph:[1,1,1,1,1,1],face:1}),top2=D.top[demo.l];G2.ph.fill(0);for(let i=0;i<v('archers');i++)S.ps.push({k:'keg',rain:true,x0:X0+(GMOUTH[0]+rand(-4,4))*tz,y0:Y0+3+(-top2+GMOUTH[1])*tz,x1:tg.x-8+rand(-34*K,34*K),y1:Y0,t:-i*.06,dur:.75,dmg:v('dmg'),r:10*K})}
          else if(sel==='kiln'||sel==='font'){S.ps.push({k:'keg',x0:X0+4,y0:oy,x1:tg.x-20,y1:Y0,t:0,dur:.6,dmg:v('dmg'),r:v('splash')*K})}
          else if(sel==='well'){const n=v('chain'),hitl=[tg];for(let i=1;i<n;i++){const last=hitl[hitl.length-1],nx=S.es.filter(e=>!hitl.includes(e)&&Math.abs(e.x-last.x)<=70*K).sort((a,b)=>Math.abs(a.x-last.x)-Math.abs(b.x-last.x))[0];if(!nx)break;hitl.push(nx)}
            for(const e of hitl){hurt(e,v('dmg'),'#dff6ff');e.slow=1.5;e.slowF=v('slow')}S.fx.push({k:'bolt',pts:[[X0+2,oy]].concat(hitl.map(e=>[e.x,Y0-10])),t:0,life:.16})}
          else if(sel==='spire'){for(const e of S.es)if(Math.abs(e.x-tg.x)<=40*K){hurt(e,v('dmg'),'#dff6ff');e.frz=1.5}S.fx.push({k:'ring',x:tg.x,y:Y0,r:40*K,t:0,life:.5,col:'190,235,255'})}}
        if(sel==='roost'&&demo.l===2&&demo.br!=='b')stripHawk(S,inR,dt,near,hurt,puff,X0,Y0,K,tz);if(sel==='well'&&demo.br==='b'&&typeof stripLance==='function')stripLance(S,inR,dt,hurt);
        const want=tg?Math.atan2(Y0-10-oy,tg.x-X0):.15;S.aim=lerp(S.aim,want,Math.min(1,dt*(tg?9:2)))}
      /* shots fly, land, and are gone */
      for(let i=S.ps.length-1;i>=0;i--){const p=S.ps[i];p.t+=dt;if(p.k==='arrow'&&p.tgt.dead){S.ps.splice(i,1);continue}
        if(p.k==='pbolt'){const x=lerp(p.x0,p.x1,Math.min(1,p.t/p.dur));for(const e of S.es)if(!p.hit.includes(e)&&Math.abs(e.x-x)<8){p.hit.push(e);hurt(e,p.dmg,'#fff')}if(p.t>=p.dur)S.ps.splice(i,1);continue}if(p.t<p.dur)continue;S.ps.splice(i,1);
        if(p.k==='arrow'){hurt(p.tgt,p.dmg,p.crit?'#ffd24d':'#fff');if(p.crit&&!p.quiet)S.fx.push({k:'txt',x:p.tgt.x,y:Y0-24,s:'Crit',t:0,life:.6})}
        else if(p.k==='potion'){const x=p.tgt.x;S.fx.push({k:'ring',x,y:Y0,r:30*K,t:0,life:.35,col:hexCol(p.tgt.thr||0)});for(const e of S.es)if(Math.abs(e.x-x)<=30*K){const th=Math.min(8,e.thr||0);hurt(e,p.dmg*(1+v('ramp')*th),'#b8ff9a');e.thr=Math.min(8,th+2);e.slow=.6;e.slowF=.05*e.thr;if(e.thr>=8&&demo.l===2){e.thr=0;e.frz=1.5;e.toad=1.5}}}
        else{S.fx.push({k:p.rain?'hit':'blast',x:p.x1,y:p.y1,r:p.r,t:0,life:p.rain?.2:.45,col:'#fff'});for(const e of S.es)if(Math.abs(e.x-p.x1)<=p.r){hurt(e,p.dmg,'#ffb347');if(demo.br==='b'&&sel==='kiln')e.frz=.5}
          if(sel==='font'||(sel==='kiln'&&demo.l===2&&demo.br!=='b')||(sel==='gallery'&&demo.l===2&&demo.br!=='b'))S.fx.push({k:'burn',x:p.x1,y:p.y1,r:p.r*.8,t:0,life:2})}}
      for(const f of S.fx){if(f.k!=='crack')continue;const was=f.front;f.front=Math.min(f.x1,f.front+640*K*dt);while(f.next<=f.front){f.sp.push({x:f.next+rand(-2,2),t:f.t});f.next+=rand(13,19)*K}
        for(const e of S.es)if(!f.hit.includes(e)&&e.x>=was-6&&e.x<=f.front+6){f.hit.push(e);hurt(e,f.dmg,f.hot?'#ffb347':'#fff');e.toss=.42;e.frz=Math.max(e.frz,f.stun);if(f.hot)e.burn=1.2}
        if(f.hot)for(const e of S.es)if(e.x>=f.x0&&e.x<=f.front&&f.t<f.life-.6){e.burn=Math.max(e.burn||0,.3)}}
      for(const e of S.es)if(e.burn>0){e.burn-=dt;e.hp-=16*dt;if(Math.random()<dt*6)burst(e.x,Y0-rand(2,14),'#ff9a3c')}
      for(const f of S.fx){f.t+=dt;if(f.k==='burn')for(const e of S.es)if(Math.abs(e.x-f.x)<=f.r){e.hp-=10*dt;if(Math.random()<dt*4)burst(e.x,Y0-rand(2,12),'#ff9a3c')}}
      S.fx=S.fx.filter(f=>f.t<f.life);
      for(const e of S.es){e.hit-=dt;if(e.hawk>0)e.hawk-=dt;if(e.toad>0)e.toad-=dt;if(e.toss>0)e.toss-=dt;if(e.hp<=0&&!e.dead){e.dead=true;puff(e.x,Y0-8,e.frz>0?'190,235,255':'120,100,80')}}
      S.es=S.es.filter(e=>!e.dead&&e.x>-18)}
    const cv2=live(Hm,(c,t)=>{const dt=S.last==null?0:Math.min(.08,t-S.last);S.last=t;step(dt);const R=row(),rx=R.r*K;c.lineCap='round';
      c.save();c.beginPath();c.rect(0,0,Wm,Hm);c.clip();
      /* the ground within the farthest reach, the road, a tick every 50 */
      c.fillStyle='rgba(255,255,255,.05)';c.beginPath();c.ellipse(X0,Y0,far*K,far*K*.5,0,0,TAU);c.fill();
      c.fillStyle='rgba(230,207,156,.2)';rr(c,-12,Y0-9,Wm+24,18,9);c.fill();c.strokeStyle='rgba(20,22,45,.5)';c.lineWidth=1.5;c.setLineDash([2,9]);c.beginPath();c.moveTo(X0,Y0);c.lineTo(Wm,Y0);c.stroke();c.setLineDash([]);
      c.strokeStyle='rgba(185,192,224,.55)';c.lineWidth=1.5;for(let d=50;d<=300;d+=50){const x=X0+d*K;c.beginPath();c.moveTo(x,Y0+13);c.lineTo(x,Y0+(d%100?17:20));c.stroke()}
      if(Save.data.nums){c.font='800 10.5px "Alegreya Sans","PingFang SC","Microsoft YaHei","Noto Sans SC",sans-serif';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#161a31';c.fillStyle='#cfd4f0';for(let d=100;d<=300;d+=100){const x=X0+d*K;c.strokeText(d,x,Y0+30);c.fillText(d,x,Y0+30)}}
      /* burning ground and the lantern's light lie on the road under everything */
      for(const f of S.fx)if(f.k==='burn'){const a=Math.min(1,(f.life-f.t)*2);c.fillStyle=`rgba(255,120,40,${.18*a})`;c.beginPath();c.ellipse(f.x,f.y,f.r,f.r*.5,0,0,TAU);c.fill();for(let i=0;i<5;i++){const x=f.x+Math.sin(i*2.1+f.t*3)*f.r*.7,h=4+Math.sin(t*14+i*2)*2;c.fillStyle=`rgba(255,${150+i*15},60,${.8*a})`;c.beginPath();c.moveTo(x-3,f.y+2);c.quadraticCurveTo(x-3,f.y-h,x,f.y-h-4);c.quadraticCurveTo(x+3,f.y-h,x+3,f.y+2);c.fill()}}
      for(const f of S.fx)if(f.k==='crack'){const a=Math.min(1,(f.life-f.t)/.5);let s=f.seed;const rn=()=>{s=(s*9301+49297)%233280;return s/233280-.5};c.save();c.lineJoin='round';c.lineCap='round';c.beginPath();c.moveTo(f.x0,Y0+1);
          for(let x=f.x0+5;x<f.front;x+=5)c.lineTo(x,Y0+1+rn()*4);c.lineTo(f.front,Y0+1);c.strokeStyle=DEAD?`rgba(40,14,18,${.4*a})`:`rgba(95,70,45,${.4*a})`;c.lineWidth=9;c.stroke();c.strokeStyle=f.hot?`rgba(255,120,40,${a*(.75+.25*Math.sin(t*9))})`:DEAD?`rgba(16,3,8,${a})`:`rgba(24,15,12,${a})`;c.lineWidth=3;c.stroke();
          if(f.hot){c.strokeStyle=`rgba(255,230,150,${a})`;c.lineWidth=1;c.stroke();glow(c,(f.x0+f.front)/2,Y0,(f.front-f.x0)*.4,'255,120,40',.35*a)}c.restore();
          for(const sp of f.sp){const u=(f.t-sp.t)/.8;if(u>1)continue;const rise=u<.15?u/.15:u<.55?1:1-(u-.55)/.45,h=9*rise;c.save();c.translate(sp.x,Y0+2);
            if(DEAD){line(c,0,0,0,-h,OUT,2.8);line(c,0,0,0,-h,BONE,1.6);for(let i=0;i<3;i++)line(c,0,-h,(i-1)*2.4,-h-2.6*rise,BONE,1.1)}else{poly(c,[-3.4,0,-1,-h,1.2,-h*.6,3.4,0]);fs(c,f.hot?'#3a3036':'#8a8378',OUT,1);if(f.hot)line(c,-1,-h*.3,.4,-h*.8,'rgba(255,140,50,.9)',1)}c.restore()}}
      if(sel==='lantern'){c.fillStyle=`rgba(120,255,120,${.06+.03*Math.sin(t*3)})`;c.beginPath();c.ellipse(X0,Y0,rx,rx*.5,0,0,TAU);c.fill()}
      /* every level's reach: an arc where it crosses the road, the level on show solid and bright, the others faint */
      rows.forEach((q,i)=>{const r=q.r*K,on=q===R;c.strokeStyle='rgba(15,18,39,.9)';c.lineWidth=on?5:3.5;c.beginPath();c.ellipse(X0,Y0,r,r*.5,0,-1.2,1.2);c.stroke();
        c.strokeStyle=q.col;c.globalAlpha=on?1:.45;c.lineWidth=on?2.6:1.6;if(!on){c.setLineDash([7,5]);c.lineDashOffset=-t*9-i*3}c.beginPath();c.ellipse(X0,Y0,r,r*.5,0,-1.2,1.2);c.stroke();c.setLineDash([]);
        c.fillStyle=q.col;c.strokeStyle='#0f1227';c.lineWidth=1.5;c.beginPath();c.arc(X0+r,Y0,on?4.6:3.6,0,TAU);c.fill();c.stroke();c.globalAlpha=1});
      /* the tower at work */
      if(sel==='muster')drawMen(c,t,rx);
      /* the tower as its picture (the battle's box), drawn again at once when it fires */
      c.save();c.translate(X0,Y0+3);c.scale(tz,tz);if(memo(c,S,[110,Math.max(...D.top)+130,110,50],''+demo.l+demo.br+(DEAD?'d':'l'),S.fire>(S.pf||0)+.25,x=>{TWC='almr/'+sel+'/'+(demo.l+1)+'/'+demo.br+'/'+(DEAD?1:0);TWS0=2*tz;TWT=D.top[demo.l];try{drawTower(x,sel,demo.l+1,{t,fire:S.fire,aim:S.aim,tilt:0,br:demo.br,a:0,q:sel==='flail'?S.q:sel==='gallery'?S.gq:sel==='roost'?{hk:S.hk}:sel==='well'&&demo.br==='b'?S.lq:undefined})}finally{TWC=null}}))S.pf=S.fire;c.restore();
      if(sel==='loom'&&demo.br!=='b'&&S.hex&&!S.hex.dead){const e=S.hex,n=e.thr||0,col=hexCol(n),tp=[null,[21.8,-64],[6.6,-98.8],demo.br==='b'?[9.9,-114.7]:[7,-111.1]][demo.l+1],sx=X0+tp[0]*tz,sy=Y0+3+tp[1]*tz;
        c.save();c.globalCompositeOperation='lighter';c.lineCap='round';c.strokeStyle=`rgba(${col},.3)`;c.lineWidth=3+n*1.2;c.beginPath();c.moveTo(sx,sy);c.lineTo(e.x,Y0-9);c.stroke();c.strokeStyle=`rgba(${col},.9)`;c.lineWidth=1+n*.35;c.beginPath();c.moveTo(sx,sy);c.quadraticCurveTo((sx+e.x)/2,(sy+Y0-9)/2+Math.sin(t*20)*3,e.x,Y0-9);c.stroke();c.restore();glow(c,e.x,Y0-9,6+n*1.5,col,.8)}
      for(const f of S.fx)if(f.k==='zap'){const a=1-f.t/f.life;c.strokeStyle=`rgba(215,185,255,${a})`;c.lineWidth=3;c.beginPath();c.moveTo(f.x+6,0);c.lineTo(f.x-6,Y0*.35);c.lineTo(f.x+5,Y0*.6);c.lineTo(f.x,Y0-6);c.stroke();c.strokeStyle=`rgba(255,255,255,${a})`;c.lineWidth=1.2;c.stroke();glow(c,f.x,Y0-6,30,'215,185,255',.7*a)}
      for(const p of S.ps)if(p.k==='pbolt'){c.save();c.translate(lerp(p.x0,p.x1,Math.min(1,p.t/p.dur)),Y0-12);c.scale(.55,.55);drawPBolt(c,DEAD);c.restore()}
      if(S.beam){const e=S.beam;c.strokeStyle='rgba(255,180,60,.5)';c.lineWidth=7;c.beginPath();c.moveTo(X0,oy-6);c.lineTo(e.x,Y0-8);c.stroke();c.strokeStyle='#ffe08a';c.lineWidth=2.5;c.stroke()}
      /* whoever is on the road */
      for(const e of S.es){if(e.toad>0){c.save();c.translate(e.x,Y0+4);c.scale(-.9,.9);TOAD_ART(c,0,0,t,null);c.restore();continue}const s=ES*.52,tint=e.frz>0?'#bfefff':e.slow>0?'#7fa8c8':'#6f9d4e',walking=!e.stop&&e.frz<=0;c.save();c.translate(e.x,Y0+4);c.fillStyle='rgba(20,20,45,.3)';ell(c,0,1,7,2.6);c.fill();if(e.lift)c.translate(0,-e.lift);c.scale(-s,s);
        if(e.toss>0)c.translate(0,Math.sin(Math.PI*(1-e.toss/.42))*12/s);SPR_ON=true;try{(DEAD?ZOMBIE_ART:ENEMY_ART)[e.k](c,walking?t*5+e.ph:0,e.stop?e.atk:0,t,{tint})}finally{SPR_ON=false}if(e.hit>0){c.globalAlpha=.55;c.fillStyle='#fff';c.beginPath();c.arc(0,-11,9,0,TAU);c.fill()}c.restore();
        if(e.hp<e.max){const by=Y0-(e.k==='brute'?36:e.k==='skirm'?30:26);c.fillStyle='#0f1227';rr(c,e.x-9,by,18,3.5,1.5);c.fill();c.fillStyle='#8fcf7a';rr(c,e.x-9,by,18*Math.max(0,e.hp/e.max),3.5,1.5);c.fill()}}
      if(S.hk&&S.hk.out&&sel==='roost'&&demo.l===2&&demo.br!=='b'){const H=S.hk,dv=H.dive>0?Math.sin(Math.PI*(1-H.dive)):0;c.save();c.translate(H.x,H.y+dv*12);c.scale(.75,.75);tK_hdHawk(c,DEAD,0,0,H.face,true,dv>.2?-1:Math.sin(t*14));c.restore()}
      if(sel==='well'&&demo.br==='b'&&typeof stripLanceDraw==='function')stripLanceDraw(c,S,Y0,t);
      /* the Harpoon post's lines, harpoons and nets, and the flyers it holds down */
      if(sel==='hook'&&S.hq&&typeof HOOK_ART!=='undefined'){const net=statOf('hook',demo.l,demo.br,'net'),m=hookMouthArt(demo.l+1,demo.br==='b',-1.2,{}),mx=X0+m.x*tz,my=Y0+3+m.y*tz;
        for(const e of S.es)if(e.pin>0&&!net)HOOK_ART.line(c,mx,my,e.x,Y0-2-e.lift,1,t,DEAD,demo.l+1);
        for(const h of S.hq.hs){const u=Math.min(1,h.t/h.dur),x=lerp(h.x0,h.tgt.x,u),y=lerp(h.y0,Y0-2-(h.tgt.lift||40),u);if(net)HOOK_ART.net(c,x,y,net*K,u,t,DEAD);else{HOOK_ART.line(c,mx,my,x,y,0,t,DEAD,demo.l+1);c.save();c.translate(x,y);c.rotate(Math.atan2(y-h.y0,x-h.x0));c.scale(.6,.6);SHOT_ART.harpoon(c,{x,y,px:h.x0,py:h.y0,x0:h.x0,y0:h.y0,x1:x,y1:y,tw:{lvl:demo.l+1,br:demo.br}},DEAD);c.restore()}}
        for(const e of S.es)if(e.pin>0)HOOK_ART.pinned(c,e.x,Y0-2-e.lift,6,t,DEAD,net?'net':'hook',false)}
      /* shots in the air */
      for(const p of S.ps){const u=p.t/p.dur;if(p.k==='potion'){const x=lerp(p.x0,p.tgt.x,u),y=lerp(p.y0,Y0-10,u)-Math.sin(u*Math.PI)*18;c.save();c.translate(x,y);c.scale(.6,.6);drawPotion(c,hexCol(p.tgt.thr||0),DEAD,p.spin+u*9);c.restore();continue}if(p.k==='arrow'){const x1=p.tgt.x,y1=Y0-10,x=lerp(p.x0,x1,u),y=lerp(p.y0,y1,u)-Math.sin(u*Math.PI)*6-p.ph*3,an=Math.atan2(y1-p.y0,x1-p.x0);c.save();c.translate(x,y);c.rotate(an);if(p.needle){c.strokeStyle='#dff6ff';c.lineWidth=2.2;c.beginPath();c.moveTo(-5,0);c.lineTo(2,0);c.stroke();c.restore();continue}c.scale(.75,.75);SHOT_ART.arrow(c,{k:'arrow',crit:p.crit,t:p.t},DEAD);c.restore()}
        else if(p.rain){const x=lerp(p.x0,p.x1,u),y=lerp(p.y0,p.y1,u)-Math.sin(u*Math.PI)*40,vx=(p.x1-p.x0)/p.dur,vy=(p.y1-p.y0)/p.dur-Math.cos(u*Math.PI)*40*Math.PI/p.dur;c.save();c.translate(x,y);c.rotate(Math.atan2(vy,vx));c.scale(.6,.6);(SHOT_ART.rocket||SHOT_ART.arrow)(c,{k:'rain',rocket:true,fire:sel==='gallery'&&demo.l===2&&demo.br!=='b',t:p.t},DEAD);c.restore()}
        else{const x=lerp(p.x0,p.x1,u),y=lerp(p.y0,p.y1,u)-Math.sin(u*Math.PI)*34;c.fillStyle='rgba(20,20,45,.25)';ell(c,x,p.y1+2,5,2);c.fill();c.save();c.translate(x,y);c.scale(.7,.7);SHOT_ART.bomb(c,{k:'bomb',t:p.t,dur:p.dur,lava:sel==='font'},DEAD);c.restore()}}
      /* what just happened */
      for(const f of S.fx){const u=f.t/f.life;if(f.k==='blast'){c.strokeStyle=`rgba(255,140,90,${1-u})`;c.lineWidth=3-u*2;c.beginPath();c.ellipse(f.x,f.y,f.r*(.4+.6*u),f.r*(.4+.6*u)*.5,0,0,TAU);c.stroke();c.fillStyle=`rgba(255,200,120,${.5*(1-u)})`;c.beginPath();c.arc(f.x,f.y-6,f.r*.4*(1-u*.5),0,TAU);c.fill()}
        else if(f.k==='ring'){c.strokeStyle=`rgba(${f.col},${1-u})`;c.lineWidth=3;c.beginPath();c.ellipse(f.x,f.y,f.r*(.2+.8*u),f.r*(.2+.8*u)*.5,0,0,TAU);c.stroke()}
        else if(f.k==='bolt'){c.globalAlpha=1-u;c.strokeStyle='#dff6ff';c.lineWidth=2.2;c.beginPath();for(let i=0;i<f.pts.length-1;i++){const [ax,ay]=f.pts[i],[bx,by]=f.pts[i+1];c.moveTo(ax,ay);for(let j=1;j<4;j++)c.lineTo(lerp(ax,bx,j/4)+rand(-3,3),lerp(ay,by,j/4)+rand(-4,4));c.lineTo(bx,by)}c.stroke();c.globalAlpha=1}
        else if(f.k==='hit'){c.strokeStyle=f.col;c.globalAlpha=1-u;c.lineWidth=1.6;for(let i=0;i<4;i++){const an=i*Math.PI/2+.6,r=4+u*8;c.beginPath();c.moveTo(f.x+Math.cos(an)*3,f.y+Math.sin(an)*3);c.lineTo(f.x+Math.cos(an)*r,f.y+Math.sin(an)*r);c.stroke()}c.globalAlpha=1}
        else if(f.k==='puff'){c.fillStyle=`rgba(${f.col},${.5*(1-u)})`;for(let i=0;i<4;i++){c.beginPath();c.arc(f.x+Math.cos(i*1.6)*u*10,f.y-u*8+Math.sin(i*1.6)*u*6,4+u*5,0,TAU);c.fill()}}
        else if(f.k==='txt'){c.globalAlpha=1-u;c.font='800 11px "Alegreya Sans","PingFang SC","Microsoft YaHei","Noto Sans SC",sans-serif';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#161a31';c.fillStyle='#ffd24d';c.strokeText(f.s,f.x,f.y-u*10);c.fillText(f.s,f.x,f.y-u*10);c.globalAlpha=1}}
      c.restore()},Wm,true);
    const box=el('div','rmap');box.appendChild(el('b','','Reach, to scale'));box.appendChild(cv2);box.appendChild(el('small','','Tap a level below to watch it at work.'));return box}
  function book(sel){show('sBook');$('bNums').textContent=Save.data.nums?'Numbers: on':'Numbers: off';sel=sel||cache.book||'bastion';if(!DEAD&&(sel==='gorrath'||NRULES.some(r=>r.id===sel)))sel='bastion';cache.book=sel;const bt=$('bookT'),be=$('bookE'),bn=$('bookN'),R=$('bookR');bt.innerHTML='';be.innerHTML='';bn.innerHTML='';$('bookNH').hidden=bn.hidden=!DEAD;
    const mk=(k,cv2,box,name)=>{const kn=known(k),b=el('button','ent'+(k===sel?' on':'')+(kn?'':' unk'));b.appendChild(cv2);b.title=kn?name:'Not yet known';b.setAttribute('aria-label',kn?name:'Not yet known');b.onclick=()=>{SFX.click();book(k)};box.appendChild(b)};
    for(const k of TOWER_KEYS)mk(k,towerIcon(k,3,56),bt,NM(TOWERS[k],0));for(const k of SPECIALS)mk(k,towerIcon(k,1,56),bt,NM(TOWERS[k],0));for(const k of HKEYS)mk(k,heroPortrait(k,56),bt,HEROES[k].name);
    {const bs=$('bookS');bs.innerHTML='';for(const s of SPELLS){const w=document.createElement('span');w.innerHTML=spellArt(s.id);mk(s.id,w.firstChild,bs,SNM(s))}}   /* the spells (0487-spells.js) */
    for(const k in (DEAD?ZENEMIES:ENEMIES))mk(k,enemyPortrait(k,56),be,EDEF(k).name);
    if(DEAD)for(const r of NRULES)mk(r.id,ruleIcon(r.id,56),bn,r.name);
    R.innerHTML='';R.scrollTop=0;const NR=DEAD&&NRULES.find(r=>r.id===sel);
    if(SPELL_BY[sel]){if(known(sel))spellPage(R,sel);else spellLocked(R,sel);return}
    if(!known(sel)){const sil=el('div','big sil');sil.appendChild(TOWERS[sel]?towerIcon(sel,1,170):HEROES[sel]?heroPortrait(sel,170):enemyPortrait(sel,170));R.appendChild(sil);
      if(TOWERS[sel]&&isTwin(sel)){R.appendChild(el('h3','',NM(TOWERS[sel],0)));R.appendChild(el('div','role','A twin not yet opened'));R.appendChild(el('p','',`Every tower has a twin that does its work the opposite way. This one is the ${NM(TOWERS[twinOf(sel)],0)}'s. Open it with stars in the War Room, then equip it there.`))}
      else if(TOWERS[sel]){const r=spRoad(sel);R.appendChild(el('h3','','A tower of the road ahead'));R.appendChild(el('div','role','Not yet reached'));R.appendChild(el('p','',`Every road has a tower of its own, raised only on that road's golden site. This one stands on ${LN(LEVELS[r])}. Win ${LN(LEVELS[r-1])} and the road opens.`))}
      else if(HEROES[sel]){R.appendChild(el('h3','',HEROES[sel].name));R.appendChild(el('div','role','Not yet unlocked'));R.appendChild(el('p','',`Win ${heroNeed(sel)} and ${HEROES[sel].name} joins you. Until then the Almanac keeps its page shut.`))}
      else{const r=LEVELS.findIndex(L=>(DEAD?L.dwaves:L.waves).some(w=>w.some(g=>g[0]===sel)));R.appendChild(el('h3','','Not yet met'));R.appendChild(el('div','role','Something on the road'));R.appendChild(el('p','',r>=0&&open(r)?`The scouts have seen it on ${LN(LEVELS[r])}. Meet it there and the Almanac fills in its page.`:'Nothing is known of it yet. The Almanac writes an enemy down the first time it comes down the road.'))}
      R.appendChild(el('p','lead','Towers appear here once their road is open, heroes once they are unlocked, and enemies once you have faced them.')).style.marginTop='14px';return}
    if(NR){const big=live(170,(c,t)=>{c.translate(85,146);c.scale(1.5,1.5);RULE_ART[NR.id](c,t)});big.className='big';R.appendChild(big);R.appendChild(el('h3','',NR.name));R.appendChild(el('div','role','A rule of the long night'));
      for(const p of NR.long)R.appendChild(el('p','',p));R.appendChild(el('div','beat',`<b>What to do.</b> ${NR.beat}`))}
    else if(HEROES[sel]){const D=HEROES[sel],big=live(170,(c,t)=>{const z=170/(typeof hkBox==='function'?hkBox(sel):sel==='witch'?84:72),q=t%4.2;c.translate(85,170*.95);c.scale(z,z);HERO_ART[sel](c,q<1.5?t*6.5:0,q>3.1&&q<3.8?(q-3.1)/.7:0,t,typeof hkBookPose==='function'?hkBookPose(sel,t):undefined)});big.className='big';R.appendChild(big);R.appendChild(el('h3','',D.name));R.appendChild(el('div','role',D.title));
      R.appendChild(el('p','',DWT(D.desc+' Tap the hero, or the portrait, then tap where to stand. Enemies on foot swing at a hero within reach as they pass, and Skirmishers throw at one in range. A fallen hero returns after '+D.respawn+' seconds, and Moonwells mend heroes like towers.')));
      const hp=Math.round(D.hp*(1+.3*perk('h1'))),dps=D.dmg/D.rate*(sel==='hunter'?1.4:1),dpe=dps*(1+.3*perk('h2'));let bars=pipRow('Health','walls',D.hp,hp,hp)+pipRow('Hit','hit',dps,dpe,Math.round(dpe)+'/s');
      if(D.armor[0])bars+=pipRow('Armor','armor',D.armor[0],D.armor[0],D.armor[0]*100+'%');if(D.range)bars+=pipRow('Reach','reach',D.range,D.range,D.range);bars+=pipRow('Moves','move',D.speed,D.speed,D.speed)+figRow('Holds',D.block,D.block+perk('h3'));
      if(D.mend)bars+=pipRow('Mends','mend',D.mend*300,D.mend*300,Math.round(D.mend*100)+'% a second');R.appendChild(el('div','',`<div class="bars">${bars}</div>`));
      const st=[];if(typeof dmgChip==='function'&&dmgChip(sel))st.push(dmgChip(sel));if(D.range)st.push('<li>hits flyers</li>');if(D.splash)st.push(`<li><b>${D.splash}</b> burst</li>`);st.push(`<li>returns in <b>${D.respawn}s</b></li>`);R.appendChild(el('ul','chips',st.map(LT).join('')));R.appendChild(el('div','beat',`<b>Skill: ${HSK(D).name}.</b> ${HSK(D).text} Ready again after ${HSK(D).cd} seconds.`)).style.borderLeftColor='var(--brass)';if(typeof heroBookMore==='function')heroBookMore(R,sel,D);R.appendChild(el('div','beat',DWT(`<b>How to use ${D.him||sel==='hunter'||sel==='mason'?'him':'her'}.</b> ${D.how} Sappers ignore heroes and go for towers.`)));
      R.appendChild(el('p','lead','Choose your hero on any road\'s sheet before you start.')).style.marginTop='14px'}
    else if(TOWERS[sel]){const D=TOWERS[sel],max=D.max||3,hd=el('div','thd'),tx=el('div','tx'),demo={l:0,br:'a'},rm=reachMap(sel,demo);tx.appendChild(el('h3','',NM(D,0)));tx.appendChild(el('div','role',DWT(D.role)+(D.only?'. Only on '+LN(LEVELS.find(l=>l.name===D.only))+', on its golden site':'')+(isTwin(sel)?'. The '+NM(TOWERS[twinOf(sel)],0)+"'s twin":'')));tx.appendChild(el('p','',TDESC(D)));hd.appendChild(tx);if(rm)hd.appendChild(rm);R.appendChild(hd);const lv=el('div','lv'+(D.alt?' four':''));
      const colm=(l,br)=>{const d=el('div');if(l===2&&D.alt&&!formOpen(sel,br)){d.className='lk';d.appendChild(towerIcon(sel,3,120,br));d.appendChild(el('b','',ICON.lock+'Locked'));d.appendChild(el('p','ab',`Win ${formNeed(sel)} to unlock both final forms of the ${NM(D,0)}.`));lv.appendChild(d);return}const ph=l*.41+(br==='b'?.5:0),z=Math.min(sel==='gate'?1.7:1.5,104/D.top[l]);
        /* each level stands still, large, looking up the road; the reach map beside the description is where a level is seen at work, and tapping a column puts that level on it */
        const pic=live(140,(c,t)=>{c.translate(70,sel==='gate'?96:124);c.scale(z,z);TWC='alm/'+sel+'/'+(l+1)+'/'+br+'/'+(DEAD?1:0);TWS0=2*z;TWT=D.top[l];try{drawTower(c,sel,l+1,{t:t+ph*3,fire:0,aim:.15,tilt:0,br,a:Math.PI/2})}finally{TWC=null}},140);   /* still parts from their pictures (tw_still) */pic.className='pic';d.appendChild(pic);
        d.appendChild(el('b','',(rm?`<i class="sw" style="background:${LVCOL[br==='b'?3:l]}"></i>`:'')+(br==='b'?ALTN(D):NM(D,l))));d.appendChild(el('ul','chips',`<li><b>${D.cost[l]}</b> gold</li>`));d.appendChild(el('div','',statList(sel,l,null,br)));
        d.appendChild(el('p','ab',DWT(br==='b'?D.alt.up:l?D.up[l]:sel==='muster'?'The men hold the road at the flag. Only javelins and torches reach the yard.':sel==='hook'?'Only shoots flyers, and hauls them down to the road.':sel==='gallery'?'Cannot hit flyers. The arrows fall on a spot.':sel==='flail'?'Cannot hit flyers. Hits everything on the crack at once.':sel==='loom'?'Can hit flyers. Ignores armor.':sel==='drum'?'Never shoots. Build it among the towers.':sel==='farm'?'Holds nobody and cannot fight. Build it where nothing can reach it.':sel==='gate'?'Stands on a toll site, on the road. Everyone on foot stops and pays once.':sel==='lantern'?'Slows by 35%. Reaches flyers.':sel==='spire'?'Freezes for 1.5 seconds. Can hit flyers.':sel==='roost'||sel==='well'||sel==='obelisk'||sel==='hide'?'Can hit flyers.':sel==='kiln'||sel==='font'?'Cannot hit flyers.':'Hits everything at its gate at once.')));if(l===2&&CROWN_TEXT[sel])d.appendChild(el('p','ab crown',ICON.crown.replace('class="big"','class="cr"')+'Crowned: '+CROWN_TEXT[sel][br]));if(rm){d.classList.add('lvp');if(l===0&&br==='a')d.classList.add('on');d.onclick=()=>{SFX.click();demo.l=l;demo.br=br;for(const q of lv.children)q.classList.toggle('on',q===d)}}lv.appendChild(d)};
      for(let l=0;l<max;l++){colm(l,'a');if(l===2&&D.alt){lv.appendChild(el('div','or','or'));colm(2,'b')}}R.appendChild(lv);if(typeof LM!=='undefined'&&LM[sel])R.appendChild(landmarkInfo(sel));if(typeof abilInfo==='function')abilInfo(R,sel)}   /* the final forms' abilities (0505k-abil.js) */
    else{const D=EDEF(sel),z=Math.min(Math.min(170/36,(170*.78)/(D.h/1.2+(D.boss?16:sel==='sapper'?16:6)))*(D.sc||1),170*.9/(D.r/1.2/(D.sc||1)*3.8)),big=live(170,(c,t)=>{const q=t%3.6,k=!D.fly&&!D.sap&&D.dmg&&q>2.7?(q-2.7)/.9:0;c.translate(170*.46,170*(D.fly?.52:.9)+(D.fly?Math.sin(t*3)*4:0));c.scale(z,z);EART(sel)(c,k?0:t*5,k,t,Object.assign({tint:'#6f9d4e'},hordePose(sel,t)))});big.className='big';R.appendChild(big);R.appendChild(el('h3','',D.name));
      R.appendChild(el('div','role',D.king?'The last of them':D.fly?'Flyer':D.sap?'Tower breaker':D.boss?'Boss':D.siege?'Siege engine':D.ranged?'Ranged':D.heal?'Healer':D.call?'Caller':D.leap?'Fast':D.burrow?'Burrower':D.ward?'Warder':D.regen?'Heavy, mends itself':D.armor>.5?'Armored':D.hp>300?'Heavy':'Foot soldier'));R.appendChild(el('p','',D.trait));
      const sp=D.spd>=60?'fast':D.spd>=40?'quick':D.spd>=28?'steady':'slow',bite=D.sap?D.dmg/3:D.dmg?D.dmg/D.rate:0;let bars=pipRow('Health','ehp',D.hp,D.hp,D.hp)+pipRow('Speed','espd',D.spd,D.spd,sp+' ('+D.spd+')')+pipRow('Bite','bite',bite,bite,D.sap?'explodes for '+D.dmg:D.dmg?D.dmg+' every '+D.rate+'s':'none');
      if(D.armor)bars+=pipRow('Armor','armor',D.armor,D.armor,Math.round(D.armor*100)+'%');if(D.mres)bars+=pipRow('Magic','armor',D.mres,D.mres,Math.round(D.mres*100)+'% resisted');bars+=pipRow('Gold','gold',D.gold,D.gold,D.gold);R.appendChild(el('div','',`<div class="bars">${bars}</div>`));
      const st=[];if(D.ranged)st.push(`<li>throws from <b>${D.range}</b> away</li>`);if(!D.dmg)st.push('<li>does not attack towers</li>');
      if(D.torch)st.push('<li>sets towers <b>burning</b></li>');if(D.armor)st.push(`<li><b>${Math.round(D.armor*100)}%</b> armor</li>`);if(D.mres)st.push(`<li><b>${Math.round(D.mres*100)}%</b> magic resistance</li>`);if(typeof weakChip==='function'&&weakChip(D))st.push(weakChip(D,1));if(D.heal)st.push(`<li>heals <b>${D.heal}</b> around it</li>`);if(D.rise)st.push(`<li>gets up once at <b>${Math.round(D.rise*100)}%</b>${D.riseAny?', burned or not':''}</li>`);if(D.burst)st.push(`<li>bursts for <b>${D.burst}</b></li>`);if(D.drop)st.push('<li>lets out a <b>Shambler</b></li>');if(D.call)st.push(`<li>calls <b>${D.call}</b> Shamblers at a time</li>`);
      st.push(D.lives>50?'<li>the road is lost if he gets through</li>':`<li>costs <b>${D.lives}</b> ${D.lives>1?'lives':'life'} if it gets through</li>`);if(D.fly)st.push('<li>flies, cannot be held</li>');if(D.toll>1)st.push(`<li>pays <b>${D.toll}</b> at a toll gate</li>`);
      R.appendChild(el('ul','chips',st.map(LT).join('')));R.appendChild(el('div','beat',`<b>How to beat it.</b> ${DEAD&&DBEAT[sel]||DWT(BEAT[sel])}`));if(!DEAD&&SCOUT[sel])R.appendChild(el('p','scout',`<b>Scouts' note.</b> ${SCOUT[sel]}`));
      R.appendChild(el('p','lead','Health grows with each wave and on later roads.')).style.marginTop='14px'}}

  function play(){return UI.play.apply(UI,arguments)}   /* the road sheet's buttons too: the parts that wrap UI.play must hear of every battle */
  function play0(i,ti,sb,vis){if(sb)sbSide=isSide(i);if(!sb&&!heroOpen(Save.data.hero))Save.data.hero='warden';applyKit();inspect(null);show(null);G.mode='play';setupLevel(i,false,ti|0,sb,vis);hud.hidden=false;for(const k in cache)delete cache[k];clearToasts();hint(null);closeMenu();itemBar();const L=G.L;
    $('pLives').hidden=$('pWave').hidden=$('nextBox').hidden=!!sb;$('sbTop').hidden=$('sbBar').hidden=!sb;$('sbRow').hidden=true;$('bSpeed').classList.remove('on');
    heroUI();$('sbPop').hidden=true;sbOpen=null;
    $('sp0').classList.toggle('barred',!G.mod.spells);$('sp1').classList.toggle('barred',!G.mod.spells);$('sp1').querySelector('.nm').textContent=DWT("Mason's oath");$('items').hidden=!G.mod.spells;
    cv.classList.remove('enter');void cv.offsetWidth;cv.classList.add('enter');Music.start('battle');
    if(sb){sandboxUI();banner('Sandbox','Nothing can be lost, and everything is unlocked')}
    else{nextPanel();banner(G.ti?G.mod.name:LN(L),G.ti?(G.dead?G.mod.line:trialLines(L,G.ti)[0]):LB(L));if(G.hero)toast(heroPortrait(G.hero.kind,56),HSK(G.hero.def).name,HSK(G.hero.def).text+' Tap the gold button over the portrait.','Hero skill');{const spP=G.plots.find(p=>p.special);if(!(typeof rbFeature==='function'&&rbFeature(L)))toast(L.spots.length?spotIcon(L.spots[0].kind,56):towerIcon(spP?spP.special:'roost',1,56),LF(L)[0],LF(L)[1],'Only on this road');   /* a badge until read (0505z-intro.js) */
      /* the golden site: only where this trial has one; on the Caldera its tower is the Heart of the Mountain */
      if(spP){const sk=spP.special,hrt=L.ring&&sk==='font';toast(towerIcon(sk,1,56),hrt?(G.dead?'The Black Heart':'Heart of the Mountain'):NM(TOWERS[sk],0),(hrt?'Reaches the whole ring with a slow, heavy throw':DWT(TOWERS[sk].role))+(spP.ruin?'. It lies in ruins on its golden site: tap it to repair it.':'. Build it on the golden site.'),'Only on this road')}}if(G.engine&&!(typeof rbEngine==='function'&&rbEngine())&&!Save.data.seen['eng'+G.engine.kind]){Save.data.seen['eng'+G.engine.kind]=1;Save.store();toast(engineIcon(G.engine.kind,56),engineName(G.engine),G.engine.def.tell,'Only on this road')}if(L.tolls.length&&!Save.data.seen.toll){Save.data.seen.toll=1;Save.store();toast(towerIcon('gate',1,56),DWT('Toll gate'),'A gate can stand on the toll site, on the road itself. Everyone on foot who passes stops and pays.','Toll site')}}}
  const replay=()=>play(G.li,G.ti,G.sandbox,G.rule);
  function pause(on){if(G.mode!=='play'||G.over||G.rev||!$('sEnd').hidden)return;G.paused=on;$('sPause').hidden=!on;if(on){$('pauseLine').textContent=G.sandbox?'Sandbox, '+LN(G.L)+'.':`${LN(G.L)}, ${G.mod.name.toLowerCase()}, ${G.diff.name.toLowerCase()}, wave ${Math.max(0,G.wave+1)} of ${G.waves.length}.`;closeMenu();G.cast=false;G.heroSel=false}}
  function end(won){G.paused=true;closeMenu();G.cast=false;G.heroSel=false;camReset();const p=$('endPanel');p.classList.toggle('lost',!won);p.classList.remove('bleed','jolt','dawn');$('sEnd').classList.remove('rvgone','dwgone');$('sEnd').hidden=false;const A=$('bEndA'),B=$('bEndB'),C=$('bEndC');let gems=5;
    if(won){const was=[0,1,2,3,4].map(wonDay),wasN=starsOf(G.li)[1]>0,wasS=isSide(G.li)&&starsOf(G.li)[0]>0,lim=G.mod.lives,df=G.diff,n=Math.min(df.cap,lim<=5?3:G.lives>=Math.ceil(lim*.85)?3:G.lives>=Math.ceil(lim*.45)?2:1),dn=G.dead,DS=G.ti?Save.data.dstars2:Save.data.dstars,DL=G.ti?Save.data.dleg2:Save.data.dleg,prev=dn?DS[G.li]:starsOf(G.li)[G.ti];gems=Math.round((15+10*n+(prev?0:30))*df.gems);if(!G.testRev){if(dn){if(df===DIFFS[2])DL[G.li]=1;DS[G.li]=Math.max(prev,n)}else{if(df===DIFFS[2])legendOf(G.li)[G.ti]=1;starsOf(G.li)[G.ti]=Math.max(prev,n)}}SFX.win();
      $('endH').textContent='The road holds';$('endStars').innerHTML=stars(n);$('endStars').hidden=false;
      $('endP').textContent=(n===3?`${G.lives} of ${lim} lives left. Nothing got past that mattered.`:df.cap<3?`${G.lives} of ${lim} lives left. Recruit pays two stars at most; play as a Veteran for the third.`:`${G.lives} of ${lim} lives left. Keep ${Math.ceil(lim*.85)} or more for three stars.`)+(df===DIFFS[2]?' Won as a Legend: this trial wears a crown.':'')+(n>prev?` ${n-prev} new ${n-prev>1?'stars':'star'} to spend at the Quartermaster.`:'');
      const nw=[];for(const k of TOWER_KEYS){const r=FORM_ROAD[k];if(isTwin(k)&&!twinOpen(k))continue;if(!was[r]&&wonDay(r)){const D=TOWERS[k];nw.push(`Unlocked: ${NM(D,2)} and ${ALTN(D)}, the final forms of the ${NM(D,0)}.`)}}if(!was[0]&&wonDay(0))nw.push('Unlocked: Hob Stonewright, the Master Mason.');if(!was[1]&&wonDay(1))nw.push('Unlocked: Corin Ashlock, the Hunter.');if(!was[2]&&wonDay(2))nw.push('Unlocked: Maeve Cinderhand, the Emberwitch.');if(isSide(G.li)&&!wasS&&!G.sandbox){const L0=G.L,nx=L0.arc.stages[L0.n+1];nw.push(nx?`Unlocked: ${LN(SIDE_BY[nx])}, the next stop of ${L0.arc.name}.`:`${L0.arc.name} is won.`)}
      if(!G.sandbox&&typeof warCanBuy==='function'&&warCanBuy())nw.push(`You have ${Save.free()} stars: open a twin tower in the War Room.`);if(nw.length)$('endP').textContent+=' '+nw.join(' ');
      A.textContent='Back to the map';A.onclick=()=>{SFX.click();go(select)};B.textContent='Play it again';B.hidden=false;B.onclick=()=>{SFX.click();go(replay)};C.hidden=true}
    else{$('endH').textContent='The gate has fallen';$('endStars').hidden=true;$('endP').textContent=DWT(`They broke through on wave ${G.wave+1} of ${G.waves.length}. An Ironhold near the gate buys time; a Moonwell beside it keeps it standing.`);
      A.textContent='Try again';A.onclick=()=>{SFX.click();go(replay)};B.hidden=true;C.hidden=false}
    if(!G.testRev)Save.data.gems+=gems;Save.store();
    $('endTally').innerHTML=`<span><b>${G.stats.kills}</b>enemies felled</span><span><b>${G.stats.built}</b>towers raised</span><span><b>${G.stats.lost}</b>towers lost</span><span><b>+${gems}</b>gems</span>`;
    /* the last road won while the world is alive: the world dies here. The last dead road won for the first time: it comes back */
    if(won&&!G.sandbox&&G.li===LEVELS.length-1){if(!Save.data.dead)Rev.start(A,B);else if(G.dead&&(Save.data.dead===1||G.testRev))Rev.dawn(A,B)}}
  function inspect(e){G.inspect=e||null;const box=$('einfo');if(!e){box.hidden=true;return}const D=e.def,wv=WV(),dm=G.diff.dmg;box.innerHTML='';box.appendChild(enemyPortrait(e.type,60));
    const st=[D.sap?`explodes for <b>${Math.round(D.dmg*(1+.06*wv)*dm)}</b>`:D.dmg?`hits towers for <b>${Math.round(D.dmg*(1+.05*wv)*dm)}</b> every ${D.rate}s${D.ranged?' from range':''}`:'does not attack towers',`speed <b>${D.spd}</b>`];if(D.torch)st.push('sets towers <b>burning</b>');
    if(D.armor)st.push(`<b>${Math.round(D.armor*100)}%</b> armor`);if(D.mres)st.push(`<b>${Math.round(D.mres*100)}%</b> magic resistance`);if(D.fly)st.push('flies');if(D.heal)st.push('heals allies');if(D.call)st.push('calls the dead');if(D.burst)st.push('bursts when it dies');if(D.drop)st.push('carries a Shambler');if(e.risen)st.push('has already risen');else if(D.rise)st.push('gets up once');
    box.appendChild(el('div','',`<h3>${D.name}</h3><div class="hpbar"><i></i></div><div class="hpt"></div><ul class="stats">${st.map(x=>'<li>'+LT(x)+'</li>').join('')}</ul>`));box.style.top=G.sandbox&&sbShow?'120px':'12px';box.hidden=false;delete cache.insp}
  /* ---------- the opening story, shown once on a new save and replayable from the title ---------- */
  const STORY=[{d:7.5,cap:"For a hundred years the King's Road carried grain, salt and song from the castle to the edge of the world."},
    {d:7.5,cap:'Then the mountain at the end of the road woke, and Gorrath the Warlord came down it with everything that crawls, flies and burns.'},
    {d:7.5,cap:'Village after village fell. The toll houses burned. The road itself became their way in.'},
    {d:7.5,cap:'Now the dark is one march from the castle, and the road is all that stands between.'},
    {d:8,cap:'You are the last Quartermaster. Raise the towers. Hold the road.'}];
  let intro=null;
  /* the pictures of the first story are in 0497-story.js (STORY_ART) */
  function introStart(){if(!G.demo)demoSetup();WMAP.ready();G.mode='title';hud.hidden=true;intro={i:-1,t:0,T:0,S:STORY,SC:STORY_ART.scenes,FX:STORY_ART.fx};show('sIntro');Music.start('main');introNext()}
  function introNext(){if(!intro||intro.roll)return;intro.i++;intro.t=0;if(intro.i>=intro.S.length){introEnd();return}const cp=$('introCap');cp.textContent=intro.S[intro.i].cap;cp.classList.remove('in');void cp.offsetWidth;cp.classList.add('in')}
  function introEnd(){if(!intro)return;
    /* the end credits: Skip, or their last card, goes on to wherever the story was going */
    if(intro.roll){const f=intro.roll.done;rollShut();Save.data.credRolled=true;Save.store();intro=null;f();return}
    const k=intro.kind;
    /* the first time the dawn's story ends, the end credits roll over its last picture */
    if(k==='dawn'&&!Save.data.credRolled){rollStart(()=>introDone(k));return}
    intro=null;introDone(k)}
  function introDone(k){
    if(k&&k.slice(0,6)==='sidet:'){go(select);return}   /* played from the Test panel: back to the map, nothing saved */
    if(k&&k.slice(0,5)==='side:'){const id=k.slice(5);Save.data.sideSeen[id]=1;Save.store();go(()=>{select();stage(ARCS.find(a=>a.id===id).stages[0])});return}
    if(k){if(k==='dead')Save.data.dstory=true;else{if(!Save.data.dawn&&Save.data.dead===2)setTimeout(()=>note('The dead road is still there. The title screen now lets you choose your world.'),2600);Save.data.dawn=true}Save.store();go(select);return}
    Save.data.intro=true;Save.store();go(title)}
  function introFrame(dt){if(!intro)return false;intro.t+=dt;intro.T+=dt;const S=intro.S[intro.i],c=$('introCv').getContext('2d'),u=clamp(intro.t/S.d,0,1),sk=c.canvas.width/W;c.setTransform(sk,0,0,sk,0,0);c.globalAlpha=1;if(intro.roll)return rollFrame(c,dt);c.save();intro.SC[intro.i](c,u,intro.T);c.restore();
    const v=c.createRadialGradient(W/2,H/2,H*.4,W/2,H/2,H);v.addColorStop(0,'rgba(8,8,20,0)');v.addColorStop(1,'rgba(8,8,20,.6)');c.fillStyle=v;c.fillRect(0,0,W,H);
    const f=Math.max(0,1-intro.t/.7,(intro.t-(S.d-.7))/.7);if(f>0){c.fillStyle=`rgba(8,8,20,${Math.min(1,f)})`;c.fillRect(0,0,W,H)}
    GFX.post('story',{t:intro.T,u,fade:1-Math.min(1,f),fx:intro.FX&&intro.FX[intro.i],key:(intro.kind||'first')+intro.i});if(intro.t>=S.d)introNext();return true}
  /* ---------- the end credits. They roll once after the dawn's story, over its last picture held still and darkened, with the
     title's music; the Credits panel replays them once the dawn has come. The column (Cred.column, 0495-credits.js) rises 40 a second until its last card,
     the seal, the thanks and the site, sits in the middle, holds there 6 s and ends. Reduced motion shows that card at once and holds it 10 s ---------- */
  function rollStart(done){const R=intro.roll={t:0,hold:0,done},el=$('roll'),cp=$('introCap');intro.i=intro.S.length-1;intro.t=0;cp.classList.remove('in');cp.textContent='';
    R.col=el.firstElementChild;Cred.column(R.col);R.col.style.transform=`translateY(${H}px)`;el.hidden=false;$('bSkip').textContent='Skip the credits'}
  function rollShut(){$('roll').hidden=true;$('bSkip').textContent='Skip the story'}
  function rollFrame(c,dt){const R=intro.roll,n=intro.S.length-1;R.t+=dt;c.save();intro.SC[n](c,1,intro.T);c.restore();
    const a=.52+.48*Math.max(0,1-R.t/1.2);c.fillStyle=`rgba(8,8,20,${a})`;c.fillRect(0,0,W,H);
    GFX.post('story',{t:intro.T,u:1,fade:1-a,fx:intro.FX&&intro.FX[n],key:'dawn'+n});
    const e=R.col.lastElementChild,end=H/2-(e.offsetTop+e.offsetHeight/2),y=REDUCED?end:Math.max(end,H-R.t*40);R.col.style.transform=`translateY(${y}px)`;
    if(y<=end&&(R.hold+=dt)>(REDUCED?10:6))introEnd();return true}
  function rollReplay(){const back=G.mode==='select'?select:title;$('sCred').hidden=true;$('sSet').hidden=true;
    go(()=>{demoSetup();G.mode='title';hud.hidden=true;intro={i:STORY3.length-1,t:0,T:0,S:STORY3,SC:STORY_ART2.dawn.scenes,FX:STORY_ART2.dawn.fx,kind:'roll'};show('sIntro');Music.start('main');rollStart(()=>go(back))})}
  /* ---------- the second story: what the Hollowing was. Shown once after it happens, and by the Story button while the world is dead ---------- */
  const STORY2=[{d:8,cap:'Gorrath did not come down the mountain to conquer. He came down it running.'},
    {d:8.5,cap:'For a hundred years his kind stood at the mouth of the mountain and kept one door shut. You broke the last of them on the road.'},
    {d:12,cap:"Now the door is open, and everything that ever died on the King's Road is getting back up."},
    {d:9,cap:'The towers still stand, though the masons will not say what they are built of now. Hold the road, Quartermaster. There is nowhere left for it to end.'}];
  /* the pictures of the second story are in 0498-story2.js (STORY_ART2.dead) */
  /* ---------- the third story: the morning after. Shown once after the dawn, and by the Story button in the living world from then on ---------- */
  const STORY3=[{d:8.5,cap:'Gorrath went back up the mountain. He had kept that door for a hundred years, and what was left of him remembered how.'},
    {d:8.5,cap:'He shut it from the inside. There was nobody left to shut it from the outside.'},
    {d:8.5,cap:"Morning came down the King's Road for the first time in a long year, and where it touched, the dead lay down."},
    {d:9.5,cap:'The towers are stone again, and the road holds. But some nights the mountain knocks, Quartermaster, and you still know the way.'}];
  /* the pictures of the third story are in 0498-story2.js (STORY_ART2.dawn) */
  function tale(S,ART,kind){
    demoSetup();G.mode='title';hud.hidden=true;intro={i:-1,t:0,T:0,S,SC:ART.scenes,FX:ART.fx,kind};show('sIntro');Music.start('main');introNext()}
  const story2=()=>tale(STORY2,STORY_ART2.dead,'dead'),story3=()=>tale(STORY3,STORY_ART2.dawn,'dawn');
  /* test only: the last moment of a won battle on the last road, so the Hollowing can be watched without playing up to it. Nothing is saved for the win */
  function stageRev(){play(4,0);G.testRev=true;clearToasts();const ord=['bastion','roost','well','kiln'];G.plots.forEach((p,i)=>{if(p.special||i%2)return;const t=buildTower(p,ord[(i>>1)%4],true);for(let l=1;l<3;l++)upgradeTower(t,true,i%4?'a':'b');t.buildT=1;t.pop=0});
    G.wave=G.waves.length-1;G.spawning=false;G.nextIn=null;G.stats={kills:214,lost:1,built:G.towers.length};G.endT=1.4;G.won=true}
  /* test only, the dead road's last stop with every site built: the last wave from its first second, or the moment Gorrath falls */
  function stageNight(){play(4,0);G.testRev=true;clearToasts();const ord=['bastion','kiln','roost','well'];G.plots.forEach((p,i)=>{if(p.special){buildTower(p,p.special,true).buildT=1;return}const t=buildTower(p,ord[i%4],true);for(let l=1;l<3;l++)upgradeTower(t,true,i%3?'a':'b');t.buildT=1;t.pop=0})}
  function stageKing(){stageNight();G.gold=1500;G.wave=G.waves.length-2;startWave()}
  function stageDawn(){stageNight();G.wave=G.waves.length-1;G.spawning=false;G.nextIn=null;G.stats={kills:388,lost:2,built:G.towers.length};nextPanel();const e=spawn('gorrath',0);e.d=e.path.len*.5;e.age=1;e.hp=20;e.burnT=1.4;place(e)}
  $('introCv').onclick=()=>{if(intro&&intro.t>.5){SFX.click();introNext()}};$('bSkip').onclick=()=>{SFX.click();introEnd()};
  return{sideStory,rollReplay,openTower,drawMap:WMAP.draw,mapGeo:()=>WMAP.geo,openEngine,clearToasts,story2,story3,stageRev,stageKing,stageDawn,live,liveFrame,mapFrame:WMAP.frame,intro:introStart,introFrame,splash(){show('sSplash')},inspect,openBuild,openTower,closeMenu,refresh,banner,toast,bump,hint,onWave,tick,title,select:select0,stage,shop,book,play:play0,replay,pause,end,show,go,goLater,thumb,statBars,statList,pipRow,figRow,known};
})();

/* ================= input ================= */
function stagePoint(ev){const r=cv.getBoundingClientRect();if(document.body.classList.contains('rot'))return{x:(ev.clientY-r.top)/r.height*VW,y:(r.right-ev.clientX)/r.width*H};return{x:(ev.clientX-r.left)/r.width*VW,y:(ev.clientY-r.top)/r.height*H}}
function towerAt(x,y){let best=null;const w=32*Math.min(UIZ,1.25);for(const t of G.towers){const top=t.def.top[t.lvl-1];if(Math.abs(x-t.x)<w&&y>t.y-top&&y<t.y+14&&(!best||t.y>best.y))best=t}return best}
function plotAt(x,y){const r=36*Math.min(UIZ,1.25);for(const p of G.plots)if(!p.tower&&d2(x,y,p.x,p.y-2)<r*r)return p;return null}
function enemyAt(x,y){let best=null;for(const e of G.enemies){if(e.dead)continue;const by=e.def.fly?e.y-46:e.y;if(Math.abs(x-e.x)<e.def.r+7&&y>by-e.def.h-4&&y<by+7&&(!best||e.y>best.y))best=e}return best}
function entryAt(x,y){if(G.sandbox||G.spawning||G.wave>=G.waves.length-1)return false;const ps=wavePaths(G.wave+1);return G.L.entries.some((en,i)=>ps[i]&&d2(x,y,en.x,en.y)<900*UIZ*UIZ)}
/* a tap on the field. p is a point on the field (the camera already allowed for) */
function tap(p,ev){
  if(G.cast){const rp=G.cast==='rally'||G.cast==='perch'||G.cast==='heartaim',tw=G.sel&&G.sel.tower;if(ev.button===2||(rp&&!tw)){G.cast=false;if(rp)UI.closeMenu();return}
    if(G.cast==='star')castStar(p.x,p.y);else if(G.cast==='engine')engineTry(p.x,p.y);else if(G.cast==='spA'||G.cast==='spB')castSpell(G.cast==='spA'?0:1,p.x,p.y);
    else if(G.cast==='perch'){if(d2(p.x,p.y,tw.x,tw.y-24)<36*36){perchHome(tw);SFX.click();text('Home',tw.x,tw.y-tw.def.top[2]-30,'#e6c8ff',16)}else{const s=perchSpot(tw,p.x,p.y);if(!s){SFX.deny();text('Out of reach',p.x,p.y-10,'#ff9b8c',16);return}setPerch(tw,s)}G.cast=false;UI.closeMenu()}
    else if(G.cast==='heartaim'){heartAim(tw,p.x,p.y);G.cast=false;UI.closeMenu()}
    else if(G.cast==='rally'){const s=rallySpot(tw,p.x,p.y);if(!s){SFX.deny();text(d2(p.x,p.y,tw.x,tw.y)>TS(tw,'range')*TS(tw,'range')?'Out of reach':'Only on the road',p.x,p.y-10,'#ff9b8c',16);return}setRally(tw,s);G.cast=false;UI.closeMenu()}
    else useItem(G.cast,p.x,p.y);return}
  if(G.heroSel){G.heroSel=false;if(ev.button!==2&&!heroMove(p.x,p.y))G.heroSel=true;return}
  UI.inspect(null);if(engineAt(p.x,p.y)){SFX.click();UI.openEngine();return}const sp=spotAt(p.x,p.y);if(sp){useSpot(sp);return}
  if(heroAt(p.x,p.y)){SFX.click();UI.closeMenu();G.heroSel=true;return}
  if(entryAt(p.x,p.y)){startWave();return}
  const en=enemyAt(p.x,p.y);if(en){SFX.click();UI.closeMenu();UI.inspect(en);return}
  const t=towerAt(p.x,p.y);if(t&&t.buildT>=1){SFX.click();UI.openTower(t);return}
  const pl=plotAt(p.x,p.y);if(pl){SFX.click();UI.openBuild(pl);return}
  UI.closeMenu()}
/* one finger taps, or drags the view when it is zoomed in; two fingers pinch; the wheel zooms about the pointer. A tap acts when the finger lifts without having moved */
const PTR=new Map();let drag=null,pinch=null;
const grab=(id,q)=>({id,sx:q.x,sy:q.y,cx:CAM.x,cy:CAM.y,moved:false});
cv.addEventListener('pointermove',ev=>{const s=stagePoint(ev),p=camW(s.x,s.y);G.ptr=p;if(G.mode!=='play'){cv.style.cursor='default';return}
  const q=PTR.get(ev.pointerId);if(q){q.x=s.x;q.y=s.y;
    if(pinch&&PTR.size>=2){const [a,b]=[...PTR.values()],d=Math.hypot(a.x-b.x,a.y-b.y),mx=(a.x+b.x)/2,my=(a.y+b.y)/2;CAM.z=clamp(pinch.z0*d/pinch.d0,CAM_MIN,CAM_MAX);CAM.x=pinch.wx-mx/CAM.z;CAM.y=pinch.wy-my/CAM.z;camClamp();World.zoom(CAM.z);return}
    if(drag&&drag.id===ev.pointerId){if(!drag.moved&&Math.hypot(s.x-drag.sx,s.y-drag.sy)>9*UIZ){drag.moved=true;UI.closeMenu()}
      if(drag.moved){if(camPans()){CAM.gx=CAM.gy=null;CAM.x=drag.cx-(s.x-drag.sx)/CAM.z;CAM.y=drag.cy-(s.y-drag.sy)/CAM.z;camClamp()}return}}}
  G.hover=G.cast||G.heroSel?null:plotAt(p.x,p.y);cv.style.cursor=G.cast||G.heroSel?'crosshair':(G.hover||towerAt(p.x,p.y)||entryAt(p.x,p.y)||spotAt(p.x,p.y)||heroAt(p.x,p.y)||enemyAt(p.x,p.y)||engineAt(p.x,p.y))?'pointer':camPans()?'grab':'default'});
cv.addEventListener('pointerdown',ev=>{SFX.unlock();if(G.mode!=='play')return;const s=stagePoint(ev);G.ptr=camW(s.x,s.y);try{cv.setPointerCapture(ev.pointerId)}catch(e){}
  const q={x:s.x,y:s.y};PTR.set(ev.pointerId,q);
  if(PTR.size>=2){const [a,b]=[...PTR.values()],mx=(a.x+b.x)/2,my=(a.y+b.y)/2,w=camW(mx,my);CAM.tz=null;pinch={d0:Math.max(20,Math.hypot(a.x-b.x,a.y-b.y)),z0:CAM.z,wx:w.x,wy:w.y};drag=null;UI.closeMenu();return}
  drag=grab(ev.pointerId,q)});
function ptrUp(ev){const q=PTR.get(ev.pointerId);PTR.delete(ev.pointerId);if(!q)return;
  if(pinch){if(PTR.size<2){pinch=null;const r=[...PTR.entries()][0];drag=r?Object.assign(grab(r[0],r[1]),{moved:true}):null}return}
  if(drag&&drag.id===ev.pointerId){const mv=drag.moved;drag=null;if(mv||ev.type==='pointercancel'||G.mode!=='play'||G.paused||G.over)return;const s=stagePoint(ev);if(kitTap(s.x,s.y))return;const p=camW(s.x,s.y);G.ptr=p;tap(p,ev)}}
cv.addEventListener('pointerup',ptrUp);cv.addEventListener('pointercancel',ptrUp);
cv.addEventListener('wheel',ev=>{if(G.mode!=='play')return;ev.preventDefault();const s=stagePoint(ev);camZoomTo((CAM.tz!=null?CAM.tz:CAM.z)*(ev.deltaY<0?1.1:1/1.1),s.x,s.y);UI.closeMenu()},{passive:false});
/* the magnifier: a little closer, a little closer again, then back out. It glides (camZoomTo) */
function zoomCycle(){const z=CAM.tz!=null?CAM.tz:CAM.z,st=(CAM_MIN<.97?[CAM_MIN]:[]).concat([1,1.25,1.5]),nx=st.find(v=>v>z+.03);camZoomTo(nx!=null?nx:st[0],VW/2,H/2);UI.closeMenu()}
cv.addEventListener('contextmenu',ev=>ev.preventDefault());
const click=(id,fn)=>{$(id).onclick=()=>{SFX.unlock();SFX.click();fn()}};
$('bNext').onclick=()=>{startWave()};
$('sp0').onclick=()=>{if(!G.mod.spells||G.sp[0]>0){SFX.deny();return}SFX.click();UI.closeMenu();G.heroSel=false;G.cast=G.cast==='star'?false:'star'};
$('sp1').onclick=()=>{if(!G.mod.spells||G.sp[1]>0||!castOath())SFX.deny()};
$('heroSkill').onclick=()=>{SFX.unlock();if(!heroSkill())SFX.deny()};
$('heroBtn').onclick=()=>{const h=G.hero;if(!h||h.dead||G.paused){SFX.deny();return}SFX.click();UI.closeMenu();G.cast=false;G.heroSel=!G.heroSel};
click('bSpeed',()=>{G.speed=G.speed===1?1.5:1;$('bSpeed').classList.toggle('on',G.speed>1)});
$('bZoom').innerHTML=ICON.zoom;click('bZoom',zoomCycle);WMAP.hook();
/* button size: a saved choice, or by default larger on touch screens, larger still when the stage is shown small */
const COARSE=!!(window.matchMedia&&matchMedia('(pointer:coarse)').matches);let fitS=1;
/* default: Large on a touch screen whose stage is shown small, else Normal */
function uiLevel(){const u=Save.data.ui;return u!=null?u:!COARSE?0:fitS<1?1:0}
function applyUI(){const u=uiLevel(),cl=document.body.classList;UIZ=UI_Z[u];cl.toggle('ui1',u===1);cl.toggle('ui2',u===2)}
click('bPause',()=>UI.pause(true));click('bResume',()=>UI.pause(false));
click('bRestart',()=>UI.go(UI.replay));click('bQuit',()=>UI.go(UI.select));click('bEndC',()=>UI.go(UI.select));
click('bPlay',()=>UI.go(deadWorld()&&!Save.data.dstory?UI.story2:Save.data.dead===2&&!Save.data.dawn?UI.story3:UI.select));click('bBack',()=>UI.go(UI.title));
click('bShop',()=>UI.go(()=>UI.shop()));click('bShopX',()=>UI.go(UI.select));
click('bBook',()=>UI.go(()=>UI.book()));click('bBookX',()=>UI.go(UI.select));click('bNums',()=>{Save.data.nums=!Save.data.nums;Save.store();UI.book()});
click('bSand',()=>UI.go(()=>UI.play(0,0,true,'day')));
/* the Sound effects volume: 0 (off) to 1; an older save has only on or off (muted) */
const sfxVol=()=>{const v=Save.data.sfxv;return v==null?(Save.data.muted?0:.75):v};   /* 75% until the player picks */
let noteT=0;function note(tx){const n=$('note');n.textContent=tx;n.hidden=false;clearTimeout(noteT);noteT=setTimeout(()=>n.hidden=true,4200)}
/* the Android app (android/, build-apk.py) opens this page in a WebView whose user agent ends in HoldfastApp/n. It is always full screen and landscape,
   so the full screen buttons, the Settings row and the turn-your-phone prompt go; the phone's back button calls hfBack */
const IN_APP=/HoldfastApp\//.test(navigator.userAgent);if(IN_APP)document.body.classList.add('app');
/* the app lets sound start without a tap (setMediaPlaybackRequiresUserGesture false), so the music plays from the first screen; a browser still waits for the first tap.
   In the background the app falls silent, and the sound comes back when it is opened again */
if(IN_APP){SFX.unlock();document.addEventListener('visibilitychange',()=>{const a=SFX.ac;if(!a)return;if(document.hidden){if(a.state==='running')a.suspend()}else SFX.unlock()});
  const iv=setInterval(()=>{const a=SFX.ac;if(a&&a.state==='running'){clearInterval(iv);return}if(!document.hidden)SFX.unlock()},400)}   /* a WebView can make the context suspended at first: ask again until it runs */
/* back: stop the benchmark, close what is open, pause a battle (and resume it from the pause panel), step back a screen; on the title, 'exit' closes the app */
window.hfBack=()=>{const vis=id=>{const e=$(id);return!!e&&!e.hidden};if(Bench.on){Bench.stop();return'ok'}
  for(const id of['sReset','sCred','sSet','sBench','sTest','sStage','stoneNote'])if(vis(id)){$(id).hidden=true;return'ok'}
  if(vis('sIntro')){$('bSkip').click();return'ok'}
  if(G.mode==='play'){if(vis('sEnd'))UI.go(UI.select);else if(G.cast||G.sel){G.cast=false;UI.closeMenu()}else UI.pause(!G.paused);return'ok'}
  if(vis('sShop')||vis('sBook')){UI.go(UI.select);return'ok'}if(vis('sSelect')){UI.go(UI.title);return'ok'}
  return vis('sTitle')?'exit':'ok'};
function fullscreen(){const d=document,e=d.documentElement,on=d.fullscreenElement||d.webkitFullscreenElement;try{if(on){(d.exitFullscreen||d.webkitExitFullscreen).call(d);return}const rq=e.requestFullscreen||e.webkitRequestFullscreen;if(!rq){note('Full screen is not available in this browser.');return}
    const p=rq.call(e);if(p&&p.catch)p.catch(()=>note('Full screen is blocked inside this page. Open the downloaded holdfast.html to use it.'))}catch(er){note('Full screen is blocked inside this page. Open the downloaded holdfast.html to use it.')}}
for(const b of document.querySelectorAll('.bFull')){b.innerHTML=ICON.full;b.onclick=()=>{SFX.unlock();SFX.click();fullscreen()}}
click('bResetNo',()=>{$('sReset').hidden=true});
click('bResetYes',()=>{Save.reset();applyUI();FPS.set(false);SFX.setVol(sfxVol());Music.setOn(true);$('sReset').hidden=true;$('sSet').hidden=true;UI.title();note('Progress erased. You are starting fresh.')});
/* ---------- settings: one panel for everything that is a choice and not a move. The gear in battle and on the map, and the Settings buttons on the title screen and
   in the pause panel, all open it. The language can also be changed from the title screen and the very first screen, by a button that always names the other language ---------- */
const isFull=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
function setLang(l){Save.data.lang=l;Save.store();Lang.set(l);langButtons();
  /* the chips are handed to the language whole when they are made, so whatever is showing them is made again */
  if(G.mode==='play'){const e=G.inspect;if(G.sel&&G.sel.tower)UI.openTower(G.sel.tower);else if(G.sel)UI.closeMenu();if(e)UI.inspect(e)}
  if(!$('sBook').hidden)UI.book();if(!$('sSet').hidden)drawSet()}
function langButtons(){for(const b of document.querySelectorAll('.bLang'))b.textContent=Lang.cur==='zh'?'English':'\u4E2D\u6587'}
function drawSet(){const box=$('setRows'),mk=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};box.innerHTML='';
  const row=(label,sub,items,now,fn,raw,subCls)=>{const r=mk('div','srow'),l=mk('div','sl',label);if(raw)l.setAttribute('translate','no');if(sub)l.appendChild(mk('small',subCls||'',sub));r.appendChild(l);
    if(items){const q=mk('div','seg');if(raw)q.setAttribute('translate','no');for(const [k,name,off] of items){const b=mk('button',k===now?'on':'',name);if(off)b.disabled=true;else b.onclick=()=>{SFX.unlock();fn(k);SFX.click();drawSet()};q.appendChild(b)}r.appendChild(q)}box.appendChild(r);return r};
  row('Language \u00B7 \u8BED\u8A00','',[['en','English'],['zh','\u4E2D\u6587']],Lang.cur,setLang,true);
  row('Sound effects','Battle sounds and clicks',[[0,'Off'],[.25,'25%'],[.5,'50%'],[.75,'75%'],[1,'100%']],sfxVol(),v=>{Save.data.sfxv=v;Save.data.muted=!v;SFX.setVol(v);Save.store()});
  row('Music','',[[1,'On'],[0,'Off']],Save.data.music?1:0,v=>{Save.data.music=!!v;Music.setOn(!!v);Save.store()});
  {const no=!GFX.probe();row('Graphics',no?'This browser cannot draw the effects':'Effects, and how often towers, heroes and bosses are redrawn: lower runs faster',no?[[0,'Classic']]:GFX.NAMES.map((n,i)=>[i,n]),no?0:GFX.level(),v=>GFX.set(v))}
  /* Frame rate (FR in 04995-bench.js): Max only where the screen is faster than 60 Hz, and its button names the screen's rate */
  {const can=FR.can(),v=FR.want(),m=FR.maxHz(),hz=[72,75,90,100,120,144,165,240].reduce((a,h)=>Math.abs(h-m)/h<.08?h:a,Math.round(m)),mx=can&&v===2;
    row('Frame rate',mx?'Max: as fast as your screen. The phone heats up and the battery drains faster. The benchmark always runs at Max.':can?'Lower keeps the phone cooler and saves battery. Max runs as fast as your screen and heats the phone up. The benchmark always runs at Max.':'Your screen shows at most 60 frames a second, so Max would be the same as Normal. The benchmark always runs as fast as it can.',
      [[0,'Save battery 30'],[1,'Normal 60'],[2,can?'Max '+hz:'Max',!can]],can?v:Math.min(v,1),k=>FR.set(k),false,mx?'warn':'')}
  row('Frame counter','Frames a second: in full at the top, or small in the corner',[[0,'Off'],[1,'On'],[2,'Small']],Save.data.fps===2?2:Save.data.fps?1:0,v=>{Save.data.fps=v;Save.store();FPS.set(v)});
  row('Button size','Larger buttons are easier to tap on a phone',UI_NAMES.map((n,i)=>[i,n]),uiLevel(),v=>{Save.data.ui=v;Save.store();applyUI();UI.closeMenu()});
  row('Almanac','Bars only, or bars with the numbers beside them',[[0,'Bars'],[1,'Bars and numbers']],Save.data.nums?1:0,v=>{Save.data.nums=!!v;Save.store();if(!$('sBook').hidden)UI.book()});
  if(!IN_APP)row('Full screen','',[[1,'On'],[0,'Off']],isFull()?1:0,v=>{if(!!v!==isFull())fullscreen()});
  if(G.mode!=='play'){const r=row('Benchmark','A trailer of about a minute: every road, the horde, spells and bosses, measured with your graphics setting');const b=mk('button','btn sm','Run');b.onclick=()=>{SFX.unlock();SFX.click();Bench.start()};r.appendChild(b)}
  if(G.mode!=='play'){const r=row('Reset progress','Erase every star, favor and gem and start again');r.classList.add('danger');const b=mk('button','btn sm','Erase');b.onclick=()=>{SFX.unlock();SFX.click();$('sReset').hidden=false};r.appendChild(b)}}   /* Credits are in the map's left drawer (0505ze-credits.js) */
function openSet(){SFX.unlock();SFX.click();if(G.mode==='play'&&!G.paused)UI.pause(true);drawSet();$('sSet').hidden=false}
for(const b of document.querySelectorAll('.bSet')){if(b.classList.contains('rbtn'))b.innerHTML=ICON.gear;b.onclick=openSet}
for(const b of document.querySelectorAll('.bLang'))b.onclick=()=>{SFX.unlock();SFX.click();setLang(Lang.cur==='zh'?'en':'zh')};
click('bSetX',()=>{$('sSet').hidden=true});
/* the maker's mark: the line under the title and the stone's note open the Credits; only the Credits' own button opens the site */
$('bBy').onclick=Cred.open;$('bStoneCred').onclick=Cred.open;click('bCredX',Cred.shut);click('bSite',openSite);click('bRoll',()=>UI.rollReplay());
for(const k of['fullscreenchange','webkitfullscreenchange'])document.addEventListener(k,()=>{if(!$('sSet').hidden)drawSet()});
$('bRot').onclick=async()=>{SFX.unlock();const e=document.documentElement;let ok=false;try{const rq=e.requestFullscreen||e.webkitRequestFullscreen;if(rq)await rq.call(e)}catch(er){}
  try{if(screen.orientation&&screen.orientation.lock){await screen.orientation.lock('landscape');ok=true}}catch(er){}
  if(!ok)document.body.classList.add('rot');fit()};
click('bStory',()=>UI.go(DEAD?UI.story2:Save.data.dead===2?UI.story3:UI.intro));$('bHome').onclick=()=>{SFX.unlock();SFX.click();UI.go(UI.story3)};
/* after the dawn both worlds are open, and the title screen has the door between them */
click('bWorld',()=>{Save.data.world=deadWorld()?0:1;Save.store();UI.go(UI.title)});
$('bRun').onclick=()=>{SFX.unlock();SFX.click();UI.go(UI.story2)};
/* test panel (developer builds only): it reaches, replays and leaves the hollowed world without playing up to it */
function testOpen(){testTales(false);const d=deadWorld(),q=Save.data.dead;$('testP').textContent=(q===0?'The world is alive and the Hollowing has not happened.':q===1?'The Hollowing has happened. The dead road is waiting to be won.':'The dawn has come. Both worlds are open; this save is in the '+(d?'dead':'living')+' one.')+' Staged battles save no stars.';
  $('bT2').textContent=d?'Go to the living world':'Go to the dead world';$('sTest').hidden=false}
const testShut=()=>{$('sTest').hidden=true},toDead=()=>{const d=Save.data;if(!d.dead)d.dead=1;d.world=1;d.dstory=true;Save.store()};
click('bTest',testOpen);click('bTX',testShut);
click('bT1',()=>{testShut();Save.data.dead=0;Save.store();UI.go(UI.stageRev)});
click('bT2',()=>{testShut();const d=Save.data;if(deadWorld()){if(d.dead===1)d.dead=0;d.world=0;Save.store()}else toDead();UI.go(UI.select)});
click('bT4',()=>{testShut();toDead();UI.go(UI.stageKing)});
click('bT5',()=>{testShut();toDead();Save.data.dead=1;Save.store();UI.go(UI.stageDawn)});
click('bT6',()=>{testShut();const d=Save.data;d.stars.forEach(a=>{for(let j=0;j<4;j++)a[j]=Math.max(a[j],1)});d.dstars=d.dstars.map(n=>Math.max(n,1));d.dstars2=d.dstars2.map(n=>Math.max(n,1));d.sb=true;Save.store();note('Every road is open in both worlds.');UI.go(UI.select)});
/* the side stories without the dawn: open on the living world's map, the save's world and stars kept (Save.data.sideAll) */
click('bT10',()=>{testShut();const d=Save.data;d.sideAll=true;if(deadWorld()){if(d.dead===1)d.dead=0;d.world=0}Save.store();note('All nine side stages are open on the map of the living world: up the mountain in the east, along the coast in the south, and round the city in the south-west.');UI.go(UI.select)});
click('bT9',()=>{testShut();const d=Save.data;d.sideAll=true;for(const L of SIDE){const r=sideRec(L.id);r.s=r.s.map(()=>3)}d.stars=LEVELS.map(()=>[3,3,3,3]);d.dstars=d.dstars.map(()=>3);d.dstars2=d.dstars2.map(()=>3);d.gems=Math.max(d.gems,9999);for(const k in ZENEMIES){d.seen[k]=1;d.seen['z'+k]=1}for(const k in ENEMIES)d.seen[k]=1;if(typeof ncReset==='function')ncReset();for(const g of GOODS)d.inv[g.id]=Math.max(d.inv[g.id]|0,9);d.sb=true;Save.store();note('Everything is unlocked: every road and star, the side stories, both heroes, every final form, the whole Almanac, 9999 gems and nine of each supply. The new-enemy and new-tower cards show again.');UI.go(UI.select)});
/* the stories: one button, then the list of all of them, the road's three and every side story's. A side story played from here goes back to
   the map after its pictures */
function testTales(on){const P=$('sTest'),main=P.querySelector('.col'),box=$('testTales');main.hidden=on;box.hidden=!on;if(!on)return;box.innerHTML='';
  const add=(label,fn,cls)=>{const b=document.createElement('button');b.className='btn '+(cls||'ghost');b.textContent=label;b.onclick=()=>{SFX.click();fn()};box.appendChild(b)};
  add('Story 1: the road',()=>{testShut();UI.go(UI.intro)});add('Story 2: the Hollowing',()=>{testShut();UI.go(UI.story2)});add('Story 3: the dawn',()=>{testShut();UI.go(UI.story3)});
  for(const a of(typeof ARCS!=='undefined'?ARCS:[]))add(a.short+': '+a.name,()=>{testShut();UI.go(()=>UI.sideStory(a.id,true))});
  add('Back',()=>testTales(false),'')}
click('bTS',()=>testTales(true));
$('bBegin').onclick=()=>{SFX.unlock();SFX.click();UI.intro()};
click('bStageX',()=>{$('sStage').hidden=true});
click('bRefund',()=>{Save.data.up={};Save.store();UI.shop()});
addEventListener('keydown',ev=>{if(!$('sCred').hidden){if(ev.key==='Escape')Cred.shut();return}if(!$('sSet').hidden){if(ev.key==='Escape'&&$('sReset').hidden)$('sSet').hidden=true;return}if(G.mode!=='play')return;const k=ev.key;
  if(k==='Escape'){if(G.cast){if(G.cast==='rally'||G.cast==='perch'||G.cast==='heartaim')UI.closeMenu();G.cast=false}else if(G.heroSel)G.heroSel=false;else if(G.sel)UI.closeMenu();else UI.pause(!G.paused)}
  else if(k===' '||k==='p'||k==='P'){ev.preventDefault();UI.pause(!G.paused)}
  else if(G.paused)return;
  else if(k==='1')$('sp0').click();else if(k==='2')$('sp1').click();else if(k==='h'||k==='H')$('heroBtn').click();else if(k==='3')$('heroSkill').click();else if(k==='n'||k==='N')startWave();else if(k==='f'||k==='F')$('bSpeed').click();else if(k==='z'||k==='Z')zoomCycle()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&G.mode==='play')UI.pause(true)});

/* ================= sizing & loop ================= */
const stage=$('stage');
/* the stage is 720 high and as wide as the screen's shape allows (VW, from W to VW_MAX), so a phone wider than 16:9 is filled edge to edge: the battle and the map
   show more at the sides, the story is cropped a little top and bottom, and the screens in between are centred. Only past VW_MAX (about 22:9) do bars come back */
/* the story's canvas: 1920 x 1080 (1.5 times the stage), or on Ultra as many pixels as it covers on the screen (k, up to 1440 lines); its painted layers follow */
function storyRes(px){const ic=$('introCv'),w=px?Math.round(clamp(VW*px,1920,4096)):1920,h=Math.round(w*9/16);if(ic.width!==w){ic.width=w;ic.height=h;STORY_ART.setK(w/W)}}
function safeArea(){const s=getComputedStyle($('safeProbe'));return[s.paddingTop,s.paddingRight,s.paddingBottom,s.paddingLeft].map(v=>parseFloat(v)||0)}
function fit(){const f=$('fit');if(f.clientWidth>f.clientHeight)document.body.classList.remove('rot');const rot=document.body.classList.contains('rot'),aw=rot?f.clientHeight:f.clientWidth,ah=rot?f.clientWidth:f.clientHeight;
  const vw=Math.round(clamp(aw*H/Math.max(1,ah),W,VW_MAX)),s=Math.max(.1,Math.min(aw/vw,ah/H)),wide=vw!==VW;
  if(wide){VW=vw;SOX=(VW-W)/2;OX=fieldOX();stage.style.width=VW+'px';cv.style.width=VW+'px';$('mapCv').style.width=VW+'px';
    const ic=$('introCv'),ih=VW*H/W;ic.style.width=VW+'px';ic.style.height=ih+'px';ic.style.top=(H-ih)/2+'px'}
  stage.style.transform=`translate(-50%,-50%) ${rot?'rotate(90deg) ':''}scale(${s})`;fitS=s;if(wide&&G.L&&G.L.P)edgeMarks(G.L);
  const sa=rot?[0,0,0,0]:safeArea();stage.style.setProperty('--sl',sa[3]/s+'px');stage.style.setProperty('--sr',sa[1]/s+'px');stage.style.setProperty('--sb',sa[2]/s+'px');applyUI();
  /* the picture's resolution: the screen's pixels with the pixel ratio counted up to 2, and at most twice the 1280 x 720 stage, 1440 lines (a 4K
     screen gets 2560 x 1440, upscaled). Ultra counts the full pixel ratio, still capped at 1440 lines: a phone at x3.75 draws 3198 x 1440 on
     Ultra instead of 1706 x 768; a computer screen up to 1440p is drawn at its own resolution on every level */
  const ul=GFX.level()===3,dpr=window.devicePixelRatio||1,k=clamp(s*(ul?dpr:Math.min(dpr,2)),.6,2);storyRes(ul?k:0);if(Math.abs(k-World.k)>.01||cv.width!==Math.round(VW*k)||World.ox!==OX){cv.width=Math.round(VW*k);cv.height=Math.round(H*k);World.resize(k)}
  camLimits();if(CAM.z<CAM_MIN)CAM.z=CAM_MIN;if(wide){camClamp();if(CAM.z<=1&&!camPans())CAM.x=-OX}}
let fitT=0;addEventListener('resize',()=>{clearTimeout(fitT);fitT=setTimeout(fit,120)});
let lastT=performance.now();
/* one step and one picture for every frame the screen shows (60, 90, 120 or 144 a second), or, with Settings > Frame rate at 30 or 60 (FR in 04995-bench.js),
   for the frames that keep that pace; the ones in between do nothing at all. The benchmark drives its shots first and counts each frame's work last */
function frame(now){PACE.hz(now-(frame.rp||now));frame.rp=now;if(FR.skip(now)){requestAnimationFrame(frame);return}
  const raw=Math.min(.05,(now-lastT)/1000),w0=performance.now();lastT=now;if(Bench.on)Bench.frame(now);UI.liveFrame(raw);camTick(raw);World.tickZoom();
  if(UI.introFrame(raw)){FPS.tick(now);requestAnimationFrame(frame);return}
  const idle=Bench.idle;   /* under the benchmark's black screens nothing is moved or drawn */
  if(!G.paused&&G.mode!=='select'&&!idle)simStep(raw);   /* a battle moves in beats of 1/60 s (0500-beats.js); the title and the benchmark by the frame */   /* the title's demo battle stops, and falls silent, behind the map, the Quartermaster and the Almanac */
  if(G.rev)Rev.tick(raw);
  if(G.mode==='select'&&!$('sSelect').hidden)UI.mapFrame(raw);
  if(!idle&&(G.mode==='play'||$('sSelect').hidden&&$('sShop').hidden&&$('sBook').hidden))render();
  if(DEAD&&!$('sTitle').hidden)TitleFX.frame(raw);
  if(G.mode==='play')UI.tick();const wk=performance.now()-w0;PACE.tick(wk);if(Bench.on)Bench.after(now,wk);FPS.tick(now);requestAnimationFrame(frame)}

Save.load();Lang.set(Save.data.lang||Lang.guess());langButtons();SFX.setVol(sfxVol());Music.setOn(Save.data.music);FPS.set(Save.data.fps);FR.apply();
World.k=0;fit();UI.title();if(!Save.data.intro)UI.splash();
requestAnimationFrame(frame);
/* the launch gate (#boot, head.html) opens when the title has been drawn, the fonts have come (3 s at most) and the title's music is ready (4.5 s at most), and not
   before 1.5 s after it first showed, so its closing plays out. Its bar fills, the doors part as every gate in the game does (UI.go), and the world behind them
   settles (#cv.enter); in the app the WebView turns opaque again (HFApp.ready). Under a test driver it goes at once */
window.hfBootOk=true;
{const b=$('boot');if(b){const t0=window.hfBoot0||0,F=document.fonts;let n=0,fonts=!(F&&F.load);
  const gone=()=>{b.remove();if(window.HFApp&&HFApp.ready)HFApp.ready()};
  const open=()=>{const fs=b.querySelectorAll('.bb i'),m=getComputedStyle(fs[0]).transform;
    for(const f of fs){f.style.animation='none';f.animate([{transform:m},{transform:'none'}],{duration:340,easing:'cubic-bezier(.3,.7,.3,1)',fill:'forwards'})}
    setTimeout(()=>{b.classList.add('open');SFX.door();if(!REDUCED){cv.classList.remove('enter');void cv.offsetWidth;cv.classList.add('enter')}setTimeout(gone,800)},400)};
  const tick=()=>{const t=performance.now()-t0;if(++n>2&&t>1500&&(fonts||t>3000)&&(Music.ready()||t>4500))open();else requestAnimationFrame(tick)};
  if(navigator.webdriver)gone();
  else{if(!fonts)Promise.all([F.load('800 64px "Grenze Gotisch"'),F.load('700 20px "Alegreya Sans"')]).then(()=>fonts=true,()=>fonts=true);requestAnimationFrame(tick)}}}
</script>
<script>/* start the game (the script above, kept as data so the launch gate paints first): a frame after the gate shows, or at once when nobody
   can see it (a hidden tab, a test driver). If it fails to start, the gate goes and shows what there is */
(function(){var on=0;function go(){if(on++)return;var d=document.getElementById('hfGame'),s=document.createElement('script');s.textContent=d.textContent+'\n//# sourceURL=holdfast-game.js';d.remove();document.body.appendChild(s);if(!window.hfBootOk&&window.hfBootFail)hfBootFail()}
  if(navigator.webdriver||document.hidden)go();else{requestAnimationFrame(function(){setTimeout(go,0)});setTimeout(go,1000)}})()
</script>
</body>
</html>
