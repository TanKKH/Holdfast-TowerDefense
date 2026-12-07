/* ================= the War Room: twins opened with stars, the hero and spells chosen off the road sheet, the Quartermaster paid in Merit =================
   A screen of its own (#sWar), from the map's War Room button or the road sheet. Three tabs: Towers (one of each pair to equip; a closed twin shows
   its price), Heroes, Spells (favor two). Back goes where it came from. The road sheet keeps only the difficulty and a War Room button.
   Twins cost stars (TW_PRICE, by how many are open). Save.data.tw holds the open twins and what each cost; in a camp the seat's own tw goes with it
   (PL_KEYS, SAVE_KEYS in 0503-camp.js), and a seat whose save has no tw falls back to the Nightfall rule (twinHas).
   Stars (Save.free: won less what twins cost) are spent here; Merit, one for every star won (Save.merit: won less what favors cost), at the Quartermaster.
   A red dot on the War Room button says a twin can be opened. */
const TW_PRICE=[2,3,4,5,6];
/* a save (this phone's, or a seat's in a camp) has a twin open: its War Room record, or, for a save without one, the Nightfall rule */
function twinHas(s,k){if(!s)return false;if(s.tw&&typeof s.tw==='object')return Object.prototype.hasOwnProperty.call(s.tw,k);const r=s.stars&&s.stars[TWIN_ROAD[k]];return !!(r&&r[1]>0)}
const twinNext=()=>{const n=Object.keys(Save.data.tw||{}).filter(k=>TWIN_ROAD[k]!=null).length;return n<TW_PRICE.length?TW_PRICE[n]:0};
/* the War Room sells twins once the Ashen Caldera, the last road, is won: they are what the Hollow world and the side stories give, paid with
   the stars won there (Save.free, 05-ui.js) */
const warTwinsOk=()=>{const s=Save.data.stars[LEVELS.length-1];return !!(s&&s[0]>0)};
const warCanBuy=()=>warTwinsOk()&&Object.keys(TWIN_ROAD).some(k=>!twinHas(Save.data,k))&&Save.free()>=twinNext();
function twinBuy(k){const d=Save.data;if(!d.tw)d.tw={};if(twinHas(d,k)||!warTwinsOk())return false;const p=twinNext();if(Save.free()<p)return false;d.tw[k]=p;d.kit[roleOf(k)]=k;Save.store();applyKit();return true}
if(typeof PL_KEYS!=='undefined'&&!PL_KEYS.includes('tw'))PL_KEYS.push('tw');

/* Merit: the Quartermaster's currency, a ribboned medal */
const MERIT_ICON='<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><path d="M7 1h4l2 7H9z" fill="#c23b36"/><path d="M17 1h-4l-2 7h4z" fill="#8e2a27"/><circle cx="12" cy="15" r="7.5" fill="#e8b64a" stroke="#7a5a12" stroke-width="1.4"/><circle cx="12" cy="15" r="5" fill="none" stroke="#fff3c4" stroke-width="1" opacity=".7"/><path d="M12 10.8l1.3 2.7 3 .4-2.2 2 .6 3-2.7-1.5-2.7 1.5.6-3-2.2-2 3-.4z" fill="#fff3c4"/></svg>';
function meritPlaque(id){const e=$(id);if(e)e.innerHTML=MERIT_ICON+`<span>${Save.merit()} of ${Save.earned()}</span>`}
const meritCost=n=>`<span class="cur">${MERIT_ICON}${n} merit</span>`;

/* ---------- the screen ----------
   Three parts: a framed panel of tiles on the left (a tick on what is equipped, a lock and a price on what is closed), the chosen thing in the middle
   with what is equipped in a strip under it, and a framed card on the right (name plate, ability or skill icons that say their part when tapped, the
   damage kind, the bars, one big button). Back is a round arrow at the top left; the tabs sit at the top right. The backdrop is the map, blurred
   (0505v-polish.js). */
const WR={tab:'towers',sel:{towers:null,heroes:null,spells:null},ab:null,back:null,lv:{},rk:{},srk:{},last:null};   /* lv, rk, srk: the level, rank, spell rank chosen under the battle */
const WR_SVG=s=>`<svg viewBox="0 0 24 24" aria-hidden="true">${s}</svg>`;
const WR_ICO={
  back:WR_SVG('<path d="M15 4L7 12l8 8" fill="none" stroke="#2a1c05" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>'),
  towers:WR_SVG('<path d="M6 21V9h12v12z" fill="#cfd4f0" stroke="#2b2130" stroke-width="1.4"/><path d="M5 9V5h2.5v2h2V5h3v2h2V5H17v4z" fill="#e8ecff" stroke="#2b2130" stroke-width="1.4" stroke-linejoin="round"/><path d="M10 21v-4a2 2 0 014 0v4z" fill="#5a3a10"/>'),
  heroes:WR_SVG('<path d="M5 13c0-5 3-9 7-9s7 4 7 9v5H5z" fill="#cfd4f0" stroke="#2b2130" stroke-width="1.4" stroke-linejoin="round"/><path d="M8 13h8M12 9v9" stroke="#2b2130" stroke-width="1.8"/><path d="M12 4c1-2 4-3 6-2-2 1-3 2-3.5 4" fill="#e8574b" stroke="#2b2130" stroke-width="1.2"/>'),
  spells:WR_SVG('<path d="M12 2l2.2 6.2L20 10l-5.8 2.2L12 18l-2.2-5.8L4 10l5.8-1.8z" fill="#bfe4ff" stroke="#2b2130" stroke-width="1.3" stroke-linejoin="round"/><circle cx="19" cy="18" r="2.2" fill="#ffe08a"/><circle cx="5" cy="19" r="1.5" fill="#ffe08a"/>'),
  lock:WR_SVG('<path d="M8 11V7.5a4 4 0 018 0V11" fill="none" stroke="#e6c76e" stroke-width="2.6"/><rect x="5" y="10" width="14" height="11" rx="2" fill="#c9a24a" stroke="#2b2130" stroke-width="1.4"/><circle cx="12" cy="15" r="1.6" fill="#2b2130"/>')
};
(()=>{const s=document.createElement('section');s.className='screen full wr';s.id='sWar';s.hidden=true;
  s.innerHTML='<div class="top"><button class="wrback" id="bWarX" aria-label="Back to the map" title="Back to the map">'+WR_ICO.back+'</button><h2>War Room</h2><span class="plaque" id="warStars" title="Stars you can spend"></span><span class="sp"></span><div class="wrtabs" id="warTabs"></div></div>'+
    '<div class="wrbody"><div class="wpanel wrL"><div class="wplate" id="warLH"></div><div class="wpin" id="warL"></div></div><div class="wrC" id="warC"></div><div class="wpanel wrR"><div class="wplate" id="warRH"></div><div class="wpin" id="warR"></div><div class="wrfoot" id="warF"></div></div></div>';
  document.getElementById('stage').appendChild(s);
  const b=document.createElement('button');b.className='btn ghost sm';b.id='bWar';b.textContent='War Room';const q=document.getElementById('bShop');if(q)q.before(b)})();
function warOpen(tab,back){if(tab)WR.tab=tab;WR.back=back==null?null:back;WR.ab=null;UI.show(null);$('sWar').hidden=false;const x=$('bWarX'),t=LT(WR.back!=null?'Back to the road':'Back to the map');x.title=t;x.setAttribute('aria-label',t);
  if(typeof polishBackdrop==='function')polishBackdrop($('sWar'));warDraw()}
function warBack(){SFX.click();const b=WR.back;WR.back=null;if(b!=null){$('sWar').hidden=true;UI.show('sSelect');UI.stage(b)}else UI.go(UI.select)}
function warDraw(){const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
  $('warStars').innerHTML=ICON.starOn.replace('<svg','<svg class="ic"')+`<span>${Save.free()}</span>`;
  const tb=$('warTabs');tb.innerHTML='';
  for(const [k,name] of [['towers','Towers'],['heroes','Heroes'],['spells','Spells']]){const b=el('button','wrtab'+(WR.tab===k?' on':''),WR_ICO[k]+`<span>${name}</span>`);b.onclick=()=>{SFX.click();WR.tab=k;WR.ab=null;warDraw()};tb.appendChild(b)}
  const L=$('warL'),C=$('warC'),R=$('warR'),F=$('warF'),key=WR.tab+':'+WR.sel[WR.tab],ls=L.scrollTop,rs=WR.last===key?R.scrollTop:0;WR.last=key;L.innerHTML='';C.innerHTML='';R.innerHTML='';F.innerHTML='';
  if(WR.tab==='towers')warTowers(L,C,R,el);else if(WR.tab==='heroes')warHeroes(L,C,R,el);else warSpells(L,C,R,el);L.scrollTop=ls;R.scrollTop=rs}
/* the middle: the chosen thing at work in a small real battle (0505x-arena.js), framed like a window */
function warArena(C,el,spec,lk){const st=el('div','warena'+(lk?' lk':'')),c=document.createElement('canvas');st.appendChild(c);
  if(lk)st.appendChild(el('span','wprev',WR_ICO.lock+'<b>Preview</b>'));C.appendChild(st);
  if(typeof arenaShow==='function'){try{arenaShow(spec);arenaMount(c)}catch(e){console.error(e)}}return st}
/* under it: the levels and final forms of a tower, the ranks of a hero, I and II of a spell; a tap puts that one in the battle */
function warChips(C,el,items,cur,pick){const row=el('div','wchipr');items.forEach((it,i)=>{const b=el('button','wchip'+(i===cur?' on':'')+(it.lk?' lk':''));b.title=it.tip||it.name;
    if(it.pic)b.appendChild(it.pic);b.appendChild(el('span','',it.name));if(it.lk)b.appendChild(el('i','wcl',WR_ICO.lock));b.onclick=()=>{if(i===cur)return;SFX.click();pick(i)};row.appendChild(b)});C.appendChild(row);return row}
/* the right: icons that say their part when tapped (abilities, skills); a hero's skill is also done at once in the battle */
function warIcons(R,el,list){if(!list.length)return;const row=el('div','wabs');for(const it of list){const b=el('button','wab'+(WR.ab===it.id?' on':''));b.title=it.name;b.innerHTML=it.html;if(it.key)b.appendChild(el('i','wk',it.key));
    b.onclick=()=>{SFX.click();if(it.act)it.act();WR.ab=WR.ab===it.id&&!it.act?null:it.id;warDraw()};row.appendChild(b)}R.appendChild(row)}
function warBtn(R,el,txt,dis,fn){const b=el('button','btn wrgo',txt);b.disabled=!!dis;if(fn&&!dis)b.onclick=fn;$('warF').appendChild(b);return b}
const WR_ROMAN=['I','II','III'];
/* a tower's levels: I, II, then III, or its two final forms */
function warLevels(k){const D=TOWERS[k],max=D.max||3,ls=[];for(let l=0;l<max;l++)ls.push({l,br:'a'});if(D.alt&&max>=3)ls.push({l:2,br:'b'});return ls}
const warLvName=(k,v)=>v.br==='b'?ALTN(TOWERS[k]):NM(TOWERS[k],v.l);
/* the road's own towers (the Almanac had them): the toll gate and the five of the golden sites */
const warRoadTowers=()=>['gate'].concat(SPECIALS).filter(k=>TOWERS[k]);
const warRoadOf=k=>LEVELS.findIndex(L=>L.special&&L.special[2]===k);

/* Towers: the ten in pairs, and the road's own; a tile is equipped, open, or closed with its price */
function warTowers(L,C,R,el){const F=$('warF');applyKit();const nx=twinNext(),ok=warTwinsOk();$('warLH').textContent='Towers';
  if(!WR.sel.towers)WR.sel.towers=ORDER[0];const g=el('div','wgrid tw');
  ROLES.forEach((r,ri)=>{g.appendChild(el('span','wrole',r[2]));for(const k of r.slice(0,2)){const open=twinOpen(k),on=ORDER[ri]===k,t=el('button','wtile'+(on?' on':'')+(open?'':' lk')+(WR.sel.towers===k?' sel':''));
    t.title=NM(TOWERS[k],0);t.appendChild(towerIcon(k,2,72,'a'));if(on)t.appendChild(el('i','ck','✓'));else if(!open)t.appendChild(el('i','lock',ok&&nx?`${ICON.starOn}<b>${nx}</b>`:WR_ICO.lock));
    t.onclick=()=>{SFX.click();WR.sel.towers=k;WR.ab=null;warDraw()};g.appendChild(t)}});
  L.appendChild(g);L.appendChild(el('p','wfoot',!ok?'Win the Ashen Caldera to open the twin towers. Stars won after it, in the Hollow world and the side stories, open them one by one.':nx?`Equip one of each pair. A twin costs ${nx} stars now, in any order.`:'Equip one of each pair. Every twin is open.'));
  L.appendChild(el('div','wsec','Road towers'));const g2=el('div','wgrid rd');
  for(const k of warRoadTowers()){const kn=UI.known(k),t=el('button','wtile r'+(kn?'':' lk')+(WR.sel.towers===k?' sel':''));t.title=kn?NM(TOWERS[k],0):'';t.appendChild(towerIcon(k,1,60));if(!kn)t.appendChild(el('i','lock',WR_ICO.lock));
    t.onclick=()=>{SFX.click();WR.sel.towers=k;WR.ab=null;warDraw()};g2.appendChild(t)}
  L.appendChild(g2);L.appendChild(el('p','wfoot','Each road has a tower of its own, raised only on its golden site. The toll gate stands on a toll site, on the road.'));
  const k=WR.sel.towers,D=TOWERS[k],road=roleOf(k)<0,open=road?UI.known(k):twinOpen(k),on=ORDER.includes(k),ls=warLevels(k);
  let vi=WR.lv[k];if(vi==null||vi>=ls.length)vi=Math.min(2,ls.length-1);const v=ls[vi];
  warArena(C,el,{k:'tower',type:k,l:v.l,br:v.br},!open);
  if(ls.length>1)warChips(C,el,ls.map(q=>({name:q.l===2&&D.alt?warLvName(k,q):WR_ROMAN[q.l],tip:warLvName(k,q),pic:towerIcon(k,q.l+1,34,q.br),lk:q.l===2&&!!D.alt&&!formOpen(k,q.br)})),vi,i=>{WR.lv[k]=i;WR.ab=null;warDraw()});
  if(!road){const eq=el('div','weq');eq.appendChild(el('div','wlab','Equipped towers'));const sl=el('div','wslots');
    for(const q of ORDER){const s=el('button','wslot'+(q===k?' sel':''));s.title=NM(TOWERS[q],0);s.appendChild(towerIcon(q,1,46));s.onclick=()=>{SFX.click();WR.sel.towers=q;WR.ab=null;warDraw()};sl.appendChild(s)}
    eq.appendChild(sl);C.appendChild(eq)}
  const ri=warRoadOf(k);$('warRH').textContent=open||!road?NM(D,0):'A tower of the road ahead';
  R.appendChild(el('div','wrole2',road?(k==='gate'?DWT(D.role):ri>=0?`Only on ${LN(LEVELS[ri])}, on its golden site`:DWT(D.role)):ROLES[roleOf(k)][2]+(isTwin(k)?` · the ${NM(TOWERS[twinOf(k)],0)}'s twin`:'')));
  R.appendChild(el('h4','',warLvName(k,v)));R.appendChild(el('div','wsub',(ls.length>1?`Level ${WR_ROMAN[v.l]} · `:'')+`${D.cost[v.l]} gold`));
  R.appendChild(el('p','wtx',v.l===0?TDESC(D):DWT(v.br==='b'?D.alt.up:D.up[v.l]||TDESC(D))));
  const ab=[];if(v.l===2&&typeof AB_FORMS!=='undefined')for(const id of AB_FORMS[k+'.'+v.br]||[])if(AB[id])ab.push({id,name:AB[id].name,html:`<img src="${abIcon(id)}" alt="">`});
  warIcons(R,el,ab);const a=ab.find(x=>x.id===WR.ab);
  if(a)R.appendChild(el('div','wbeat',`<b>${a.name}.</b> ${AB[a.id].text}`));else if(ab.length)R.appendChild(el('div','wsub wtip','Tap an icon: the two abilities of this final form.'));
  if(typeof dmgChip==='function'&&dmgChip(k))R.appendChild(el('ul','chips',LT(dmgChip(k))));
  if(UI.statBars)R.insertAdjacentHTML('beforeend',UI.statBars(k,v.l,v.br));
  if(v.l===2&&CROWN_TEXT[k]&&CROWN_TEXT[k][v.br])R.appendChild(el('p','wsub wcrown',ICON.crown.replace('class="big"','class="cr"')+'Crowned: '+CROWN_TEXT[k][v.br]));
  if(road&&open&&typeof LM!=='undefined'&&LM[k]&&typeof landmarkInfo==='function')R.appendChild(landmarkInfo(k));
  if(road){F.appendChild(el('p','wnote',!open?`Win ${LN(LEVELS[Math.max(0,ri-1)])} and its road opens.`:k==='gate'?'Built on a toll site, in battle.':ri>=0?`Raised on the golden site of ${LN(LEVELS[ri])}, in battle.`:''));return}
  if(on)warBtn(R,el,'Equipped',true);else if(open)warBtn(R,el,'Equip',false,()=>{SFX.click();Save.data.kit[roleOf(k)]=k;Save.store();applyKit();warDraw()});
  else{const can=ok&&nx&&Save.free()>=nx;if(ok&&nx&&!can)F.appendChild(el('p','wnote',`You need ${nx-Save.free()} more ${nx-Save.free()>1?'stars':'star'}. Stars come from the Hollow world's roads and the side stories.`));
    warBtn(R,el,!ok?'Win the Ashen Caldera first':`Open for <span class="cur">${ICON.starOn}${nx}</span>`,!can,()=>{if(twinBuy(k)){SFX.upgrade();warDraw();const t=$('warL').querySelector('.wtile.sel');if(t)t.classList.add('wnew')}else SFX.deny()})}}

/* Heroes: six portraits; the chosen one at work at the rank chosen under it; Q, E and R say their part and are done there at once */
function warHeroes(L,C,R,el){if(!heroOpen(Save.data.hero))Save.data.hero='warden';if(!WR.sel.heroes)WR.sel.heroes=Save.data.hero;$('warLH').textContent='Heroes';const g=el('div','wgrid he');
  for(const k of HKEYS){const ok=heroOpen(k),t=el('button','wtile h'+(Save.data.hero===k?' on':'')+(ok?'':' lk')+(WR.sel.heroes===k?' sel':''));t.title=HEROES[k].name;t.appendChild(heroPortrait(k,84));
    if(Save.data.hero===k)t.appendChild(el('i','ck','✓'));else if(!ok)t.appendChild(el('i','lock',WR_ICO.lock));t.onclick=()=>{SFX.click();WR.sel.heroes=k;WR.ab=null;warDraw()};g.appendChild(t)}
  L.appendChild(g);L.appendChild(el('p','wfoot','One hero goes into battle with you. Each road you win opens another.'));
  const k=WR.sel.heroes,H=HEROES[k],ok=heroOpen(k),rk=WR.rk[k]||1;
  warArena(C,el,{k:'hero',kind:k,rank:rk},!ok);
  warChips(C,el,[1,2,3].map(n=>({name:'Rank '+WR_ROMAN[n-1]})),rk-1,i=>{WR.rk[k]=i+1;warDraw()});
  const eq=el('div','weq');eq.appendChild(el('div','wlab','Your hero'));const sl=el('div','wslots');const s=el('button','wslot h sel');s.appendChild(heroPortrait(Save.data.hero,46));s.appendChild(el('span','',HEROES[Save.data.hero].name));
  s.onclick=()=>{SFX.click();WR.sel.heroes=Save.data.hero;WR.ab=null;warDraw()};sl.appendChild(s);eq.appendChild(sl);C.appendChild(eq);
  $('warRH').textContent=H.name;R.appendChild(el('div','wrole2',DWT(H.title||'')));
  const I=typeof HK_ICON!=='undefined'&&(HK_ICON[k]||HK_ICON.warden),sk=[];const add=(key,d)=>{if(d)sk.push({id:'hk'+key,key:key.toUpperCase(),name:d.name,d,html:I&&I[key]&&typeof HK_SVG==='function'?HK_SVG(I[key]):'',act:()=>{if(typeof arenaSkill==='function')arenaSkill(key)}})};
  add('q',H.q);add('e',HSK(H));add('r',H.r);warIcons(R,el,sk);const a=sk.find(x=>x.id===WR.ab);
  if(a){R.appendChild(el('div','wbeat',`<b>${a.key}: ${a.d.name}.</b> ${DWT(a.d.text)}`+(a.key==='R'?` <i>${a.d.cost} gold, a quarter more each time in the same battle.</i>`:a.d.cd?` <i>Ready again after ${a.d.cd} seconds.</i>`:'')))}
  else{if(H.desc)R.appendChild(el('p','wtx',DWT(H.desc)));R.appendChild(el('div','wsub wtip',"Tap Q, E or R: the hero's skills, done at once in the battle."))}
  if(UI.pipRow){const st=HK_STAT[rk-1],hp=Math.round(H.hp*st*(1+.3*perk('h1'))),dps=H.dmg/H.rate*(k==='hunter'?1.4:1)*st,dpe=dps*(1+.3*perk('h2'));
    let bars=UI.pipRow('Health','walls',H.hp,hp,hp)+UI.pipRow('Hit','hit',dps,dpe,Math.round(dpe)+'/s');if(H.armor&&H.armor[0])bars+=UI.pipRow('Armor','armor',H.armor[0],H.armor[0],H.armor[0]*100+'%');
    if(H.range)bars+=UI.pipRow('Reach','reach',H.range,H.range,H.range);bars+=UI.pipRow('Moves','move',H.speed,H.speed,H.speed)+UI.figRow('Holds',H.block,H.block+perk('h3'));
    if(H.mend)bars+=UI.pipRow('Mends','mend',H.mend*300,H.mend*300,Math.round(H.mend*100)+'% a second');R.appendChild(el('div','',`<div class="bars">${bars}</div>`))}
  const ch=[];if(typeof dmgChip==='function'&&dmgChip(k))ch.push(dmgChip(k));if(H.range||H.fly)ch.push('<li>hits flyers</li>');if(H.fly)ch.push('<li>flies</li>');ch.push(`<li>returns in <b>${H.respawn}s</b></li>`);R.appendChild(el('ul','chips',ch.map(LT).join('')));
  if(H.how)R.appendChild(el('div','wbeat',`<b>How to use ${H.him||k==='hunter'||k==='mason'?'him':'her'}.</b> ${DWT(H.how)}`));
  if(typeof haRow==='function')haRow(R);
  if(Save.data.hero===k)warBtn(R,el,'Chosen',true);else if(ok)warBtn(R,el,'Choose',false,()=>{SFX.click();Save.data.hero=k;Save.store();warDraw()});else warBtn(R,el,'Win '+heroNeed(k)+' to open',true)}

/* Spells: the eight; the chosen one cast in the battle every few seconds (I or II); the two favorites in the strip */
function warSpells(L,C,R,el){const f=favs();if(!WR.sel.spells)WR.sel.spells=f[0]||SPELLS[0].id;$('warLH').textContent='Spells';const g=el('div','wgrid sp');
  for(const s of SPELLS){const op=spellOpenOut(s),on=f.includes(s.id),t=el('button','wtile s'+(on?' on':'')+(op?'':' lk')+(WR.sel.spells===s.id?' sel':''),spellArt(s.id));t.title=op?SNM(s):'';
    if(on)t.appendChild(el('i','ck','★'));else if(!op)t.appendChild(el('i','lock',WR_ICO.lock));t.onclick=()=>{SFX.click();WR.sel.spells=s.id;warDraw()};g.appendChild(t)}
  L.appendChild(g);L.appendChild(el('p','wfoot','Spells come from omens in battle: twice a road the sky offers three, and you keep one. Your two favorites are always among them.'));
  const s=SPELL_BY[WR.sel.spells],op=spellOpenOut(s),on=f.includes(s.id),rk=s.once?1:WR.srk[s.id]||1;
  warArena(C,el,{k:'spell',id:s.id,rank:rk},!op);
  if(!s.once)warChips(C,el,[{name:'I'},{name:'II',tip:'II: 30% stronger, recharges 20% sooner'}],rk-1,i=>{WR.srk[s.id]=i+1;warDraw()});
  const eq=el('div','weq');eq.appendChild(el('div','wlab','Favorites'));const sl=el('div','wslots');
  for(let i=0;i<2;i++){const id=f[i],b=el('button','wslot s'+(id===s.id?' sel':''),id?spellArt(id):'<span class="empty">+</span>');if(id){b.title=SNM(SPELL_BY[id]);b.onclick=()=>{SFX.click();WR.sel.spells=id;warDraw()}}sl.appendChild(b)}
  eq.appendChild(sl);C.appendChild(eq);
  $('warRH').textContent=op?SNM(s):'A spell not yet opened';
  R.appendChild(el('div','wspic',spellArt(s.id)));
  if(op){R.appendChild(el('div','wrole2',s.role));R.appendChild(el('p','wtx',DEAD?s.dtext:s.text));R.appendChild(el('ul','chips',(s.once?'<li>once a road</li>':`<li>recharges in ${s.cd} seconds</li><li>II: 30% stronger, recharges 20% sooner</li>`)));
    if(!DEAD)R.appendChild(el('div','wbeat',`<b>In the dead world: ${s.dname}.</b> ${s.dtext}`))}
  else R.appendChild(el('p','wtx','Opens when '+LN(LEVELS[s.open])+' is won.'));
  if(!op)warBtn(R,el,'Closed',true);else warBtn(R,el,on?'Take it off':'Make it a favorite',false,()=>{SFX.click();let F=favs().filter(id=>id!==s.id);if(!on)F=F.concat(s.id).slice(-2);Save.data.favs=F;Save.store();warDraw()})}

/* ---------- the road sheet: the difficulty and one button to the War Room. The sheet's long line (waves, roads, the road's feature) becomes three
   chips; the feature's words show when the chip is hovered ---------- */
loadout=function(pk,pk2){const db=pk.children[1];if(!db)return;const i=window.__stageI;const row=document.createElement('div');row.className='wrsheet';
  const dc=document.createElement('div');dc.className='lodiff';const lb=db.querySelector('.lbl'),sg=db.querySelector('.seg');if(lb)dc.appendChild(lb);if(sg)dc.appendChild(sg);row.appendChild(dc);
  const hx=db.querySelector('.hx');if(hx){hx.className='wdiff';row.appendChild(hx)}
  const go=document.createElement('button');go.className='wrgo3'+(warCanBuy()?' dot':'');go.innerHTML=WR_ICO.towers+'<span>War Room</span>';go.title=LT('Towers, hero and spells');go.onclick=()=>{SFX.click();warOpen(null,i)};row.appendChild(go);
  pk.innerHTML='';pk.appendChild(row);pk2.innerHTML='';pk2.hidden=true;
  try{const L=LVL(i),m=$('stageM'),n=(DEAD&&!L.side?L.dwaves:L.waves).length,F=LF(L);m.innerHTML='';m.className='wchips';
    for(const [t,tip] of [[`${n} waves`,''],[roadsIn(L),''],[F[0],F[1]]]){const c=document.createElement('span');c.textContent=t;if(tip){c.title=tip;c.className='ft'}m.appendChild(c)}}catch(e){}};

/* ---------- the map's button, the back button, Unlock everything ---------- */
function warDot(){const b=$('bWar');if(b)b.classList.toggle('dot',warCanBuy())}
document.getElementById('bWar').onclick=()=>{SFX.unlock();SFX.click();UI.go(()=>warOpen(null,null))};
document.getElementById('bWarX').onclick=warBack;
queueMicrotask(()=>{if(typeof UI==='undefined')return;
  const se0=UI.select;UI.select=function(){const r=se0.apply(this,arguments);$('sWar').hidden=true;warDot();return r};
  const hb=window.hfBack;if(typeof hb==='function')window.hfBack=function(){const w=$('sWar');if(w&&!w.hidden&&!['sSet','sReset','sCred'].some(id=>{const e=$(id);return e&&!e.hidden})){warBack();return'ok'}return hb.apply(this,arguments)};
  const b9=$('bT9');if(b9)b9.addEventListener('click',()=>{const d=Save.data;if(!d.tw)d.tw={};for(const k in TWIN_ROAD)if(!twinHas(d,k))d.tw[k]=0;Save.store()})});

(()=>{const st=document.createElement('style');st.textContent=`
#bWar.dot{position:relative}
#sWar .top{margin-bottom:22px}
#sWar .top h2{margin-left:4px}
.wrback{width:52px;height:52px;flex:none;border-radius:50%;display:grid;place-items:center;padding:0;background:radial-gradient(circle at 35% 28%,#ffe9a8,#c9962e 72%);border:3px solid #6d4b0c;box-shadow:0 4px 0 #3a2806,inset 0 1px 0 rgba(255,255,255,.5);cursor:pointer;zoom:var(--zs)}
.wrback svg{width:28px;height:28px}
.wrtabs{display:flex;gap:8px}
.wrtab{display:flex;align-items:center;gap:8px;height:48px;padding:0 18px 0 12px;border-radius:24px;border:3px solid #10132a;background:linear-gradient(#3b4380,#232a55);color:#cfd4f0;font:800 18px/1 var(--ui);box-shadow:0 4px 0 #10132a;cursor:pointer;zoom:var(--zs)}
.wrtab svg{width:28px;height:28px}
.wrtab.on{background:linear-gradient(#ffe7a0,#c99a3a);border-color:#6d4b0c;color:#2a1c05;box-shadow:0 4px 0 #6d4b0c}
.wrbody{flex:1;min-height:0;display:grid;grid-template-columns:330px 1fr 390px;gap:18px}
.wpanel{position:relative;display:flex;flex-direction:column;min-height:0;padding:30px 16px 14px;border-radius:16px;background:linear-gradient(#262d5c,#151a36);border:3px solid #0d1024;box-shadow:inset 0 0 0 2px rgba(201,162,74,.55),0 6px 0 rgba(0,0,0,.35)}
.wpanel::before,.wpanel::after{content:"";position:absolute;top:8px;width:8px;height:8px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffe9a8,#8a6418);box-shadow:0 1px 0 #000}
.wpanel::before{left:8px}.wpanel::after{right:8px}
.wplate{position:absolute;top:-16px;left:50%;transform:translateX(-50%);max-width:92%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:5px 24px 6px;border-radius:9px;background:linear-gradient(#ffe7a0,#c99a3a);border:2px solid #6d4b0c;box-shadow:0 3px 0 #6d4b0c;font:800 24px/1.05 var(--display);color:#2a1c05}
.wpin{flex:1;min-height:0;overflow:auto;touch-action:pan-y;display:flex;flex-direction:column;padding:4px 2px 2px}
.wgrid{display:grid;gap:8px;align-content:start}
.wgrid.tw{grid-template-columns:auto 1fr 1fr;align-items:center}
.wgrid.he{grid-template-columns:1fr 1fr 1fr;gap:10px}
.wgrid.sp{grid-template-columns:1fr 1fr 1fr 1fr}
.wrole{font-size:11.5px;font-weight:800;color:var(--mist);text-transform:uppercase;letter-spacing:.06em;writing-mode:vertical-rl;transform:rotate(180deg);text-align:center}
.wtile{position:relative;aspect-ratio:1;display:grid;place-items:center;padding:0;border-radius:12px;background:radial-gradient(circle at 50% 40%,#3a437c,#141833);border:3px solid #333a6c;box-shadow:0 3px 0 rgba(0,0,0,.4);cursor:pointer;overflow:visible}
.wgrid.tw .wtile{max-height:86px;aspect-ratio:auto;height:86px}
.wtile canvas{width:84%;height:84%;object-fit:contain}
.wtile.h canvas{width:90%;height:90%;border-radius:50%}
.wtile.s .art{width:70%;height:70%;display:grid;place-items:center;border-radius:50%;border:3px solid var(--brass);overflow:hidden}.wtile.s .art svg{width:60%;height:60%}.wtile .art .cd,.wslot .art .cd,.wspell .art .cd{display:none}
.wtile.on{border-color:#c9a24a}
.wtile.sel{border-color:#ffe08a;box-shadow:0 0 0 3px rgba(255,224,138,.45),0 0 18px rgba(255,224,138,.5)}
.wtile.lk canvas,.wtile.lk .art{filter:grayscale(1) brightness(.45)}
.wtile .ck{position:absolute;right:-5px;bottom:-5px;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;background:#5fbf3a;border:2px solid #10132a;color:#fff;font:900 14px/1 var(--ui);font-style:normal}
.wtile.s .ck{background:#c9962e}
.wtile .lock{position:absolute;right:-6px;bottom:-6px;display:flex;align-items:center;gap:1px;padding:2px 6px 2px 3px;border-radius:12px;background:#10132a;border:2px solid #c9a24a;font-style:normal;color:#ffe08a;font:800 14px/1 var(--ui)}
.wtile .lock svg{width:16px;height:16px}
.wtile.wnew{animation:bump .4s}
.wfoot{margin:10px 2px 0;font-size:14px;line-height:1.3;color:var(--mist);font-weight:600}
.wrC{display:flex;flex-direction:column;align-items:center;min-height:0}
.wstage{position:relative;flex:1;min-height:0;width:100%;display:flex;flex-direction:column;align-items:center;justify-content:center}
.wglow{position:absolute;left:50%;top:46%;width:420px;height:420px;margin:-210px 0 0 -210px;border-radius:50%;background:radial-gradient(circle,rgba(255,224,138,.38),rgba(255,224,138,.1) 45%,transparent 68%)}
.wped{position:relative;order:2;width:270px;height:58px;margin-top:-46px;flex:none;border-radius:50%;background:radial-gradient(ellipse at 50% 35%,#5a6290,#2a3060 60%,#151933);box-shadow:0 10px 18px rgba(0,0,0,.5),inset 0 3px 0 rgba(255,255,255,.18)}
.wbig{position:relative;order:1;z-index:1}
.wglow{z-index:0}
.wstage canvas.wbig{width:330px;height:330px;margin-bottom:0}
.wstage.hero canvas.wbig{width:250px;height:250px;border-radius:50%;margin-bottom:10px;border:4px solid #c9a24a;background:radial-gradient(#3a437c,#141833)}
.wstage.spell .wspell .art{width:210px;height:210px;display:grid;place-items:center;border-radius:50%;border:5px solid var(--brass);overflow:hidden;margin-bottom:12px;box-shadow:0 0 30px rgba(255,224,138,.35)}.wstage.spell .wspell .art svg{width:60%;height:60%}
.wstage.lk .wbig{filter:grayscale(1) brightness(.4)}
.wforms{display:flex;gap:10px;margin:-4px 0 10px}
.wform{display:flex;align-items:center;gap:6px;padding:3px 12px 3px 4px;border-radius:20px;background:rgba(15,18,39,.85);border:2px solid #333a6c;font-size:14px;font-weight:800;color:#ffe08a}
.wform canvas{width:36px;height:36px}
.weq{display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 14px 10px;border-radius:14px;background:rgba(15,18,39,.88);border:2px solid #333a6c}
.wlab{font-size:13px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--mist)}
.wslots{display:flex;gap:8px}
.wslot{width:56px;height:56px;display:grid;place-items:center;padding:0;border-radius:10px;background:radial-gradient(#3a437c,#141833);border:3px solid #c9a24a;cursor:pointer}
.wslot canvas{width:46px;height:46px}
.wslot.sel{border-color:#ffe08a;box-shadow:0 0 0 2px rgba(255,224,138,.5)}
.wslot.h{width:auto;display:flex;gap:8px;padding:0 12px 0 4px;font:800 16px/1 var(--display);color:#ffe08a}.wslot.h canvas{border-radius:50%}
.wslot.s .art{width:42px;height:42px;display:grid;place-items:center;border-radius:50%;overflow:hidden}.wslot.s .art svg{width:60%;height:60%}.wslot .empty{font:800 26px/1 var(--ui);color:#474e7c}
.wrole2{font-size:15px;font-weight:800;color:var(--mist);margin:2px 0 8px}
.wabs{display:flex;gap:6px;margin:0 0 8px}
.wab{position:relative;width:58px;height:52px;padding:0;display:grid;place-items:center;background:linear-gradient(#c9a24a,#6d4b0c);border:0;cursor:pointer;clip-path:polygon(25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%)}
.wab::before{content:"";position:absolute;inset:3px;background:radial-gradient(#3a437c,#141833);clip-path:polygon(25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%)}
.wab img,.wab svg{position:relative;width:38px;height:38px}
.wab.on{background:linear-gradient(#fff3c4,#ffd24d)}
.wab.on::before{background:radial-gradient(#5a6290,#2a3060)}
.wab .wk{position:absolute;bottom:3px;right:14px;font:900 11px/1 var(--ui);font-style:normal;color:#fff;text-shadow:0 1px 0 #000,0 0 3px #000}
.wpin h4{margin:2px 0 0;font:800 22px/1.1 var(--display);color:#ffe08a}
.wsub{font-size:13.5px;font-weight:700;color:var(--mist);margin:0 0 6px}
.wtip{margin-top:-4px}
.wtx{margin:0 0 8px;font-size:15.5px;line-height:1.32;font-weight:500;color:#e6e2d4}
.wpin .chips{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 6px;padding:0;list-style:none}.wpin .chips li{padding:2px 10px 3px;border-radius:9px;background:#0f1227;font-size:14px;font-weight:700;color:var(--mist)}.wpin .chips b{color:#fff}
.wpin .bars{margin:2px 0 4px}
.wnote{font-size:14px;color:var(--mist);margin:0 0 6px}
.wsp{flex:1}
.wrgo{align-self:center;min-width:220px;height:56px;font-size:22px;zoom:var(--zs)}
.wrgo .cur svg{width:20px;height:20px;vertical-align:-3px}
.wrsheet{display:flex;align-items:center;gap:14px;padding:8px 14px;border-radius:14px;background:#161a31;border:2px solid #333a6c}
.wrsheet .lodiff{margin:0;flex:none}
.wdiff{flex:1;font-size:14px;color:var(--mist);font-weight:600;line-height:1.25}
.wrgo3{position:relative;display:flex;align-items:center;gap:8px;height:46px;padding:0 16px 0 8px;border-radius:23px;background:linear-gradient(#ffe7a0,#c99a3a);border:3px solid #6d4b0c;box-shadow:0 4px 0 #6d4b0c;color:#2a1c05;font:800 17px/1 var(--ui);cursor:pointer;zoom:var(--zs);flex:none}
.wrgo3 svg{width:30px;height:30px}
.wrgo3.dot::after{content:"!";position:absolute;top:-8px;right:-8px;width:22px;height:22px;border-radius:50%;display:grid;place-items:center;background:#e8574b;border:2px solid #10132a;color:#fff;font:900 14px/1 var(--ui)}
.wchips{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 0!important}
.wchips span{padding:3px 11px 4px;border-radius:10px;background:#0f1227;border:1px solid #333a6c;font-size:14px;font-weight:800;color:#cfd4f0}
.wchips span.ft{border-color:#c9a24a;color:#ffe08a;cursor:help}
body.dead .wpanel{background:linear-gradient(#3a1016,#16070a);border-color:#0c0405;box-shadow:inset 0 0 0 2px rgba(255,90,74,.45),0 6px 0 rgba(0,0,0,.4)}
body.dead .wtile,body.dead .wslot,body.dead .wab::before{background:radial-gradient(circle at 50% 40%,#5a1a20,#16070a)}
body.dead .wtile.on,body.dead .wslot{border-color:#ff5a4a}
body.dead .wped{background:radial-gradient(ellipse at 50% 35%,#6a2a30,#3a1016 60%,#16070a)}
body.dead .wglow{background:radial-gradient(circle,rgba(255,90,74,.32),rgba(255,90,74,.08) 45%,transparent 68%)}
body.dead .wpin h4,body.dead .wform{color:#ff5a4a}
body.dead .wrtab{background:linear-gradient(#4a141c,#22090d);border-color:#0c0405;box-shadow:0 4px 0 #0c0405}
body.dead .wrtab.on{background:linear-gradient(#ffb0a2,#c81e24);border-color:#4a0c0e;color:#fff;box-shadow:0 4px 0 #4a0c0e}
body.dead .weq,body.dead .wrsheet{background:#16070a;border-color:#4a1a20}
#tree .brc{flex-basis:112px;min-width:112px}
body.zh .wrole{transform:none;text-orientation:upright;letter-spacing:.15em}
.warena{position:relative;flex:1;min-height:160px;width:100%;border-radius:18px;overflow:hidden;background:#141833;border:3px solid #6d4b0c;box-shadow:inset 0 0 0 2px rgba(255,224,138,.6),0 6px 0 rgba(0,0,0,.35)}
.warena canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.warena::after{content:"";position:absolute;inset:0;border-radius:15px;box-shadow:inset 0 0 26px rgba(0,0,0,.6);pointer-events:none}
.warena.lk canvas{filter:saturate(.35) brightness(.72)}
.wprev{position:absolute;left:10px;top:10px;z-index:1;display:flex;align-items:center;gap:5px;padding:3px 10px 3px 5px;border-radius:12px;background:rgba(16,19,42,.88);border:2px solid #c9a24a;color:#ffe08a;font:800 14px/1 var(--ui)}
.wprev svg{width:18px;height:18px}
.wchipr{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin:10px 0 8px;flex:none}
.wchip{display:flex;align-items:center;gap:5px;height:40px;padding:0 13px 0 4px;border-radius:20px;border:2px solid #333a6c;background:rgba(15,18,39,.92);color:#cfd4f0;font:800 15px/1 var(--ui);cursor:pointer;box-shadow:0 3px 0 rgba(0,0,0,.35);zoom:var(--zs)}
.wchip canvas{width:32px;height:32px}
.wchip.on{border-color:#6d4b0c;background:linear-gradient(#ffe7a0,#c99a3a);color:#2a1c05;box-shadow:0 3px 0 #6d4b0c}
.wchip .wcl{display:flex;font-style:normal}.wchip .wcl svg{width:15px;height:15px}
.wchip.lk:not(.on) span{opacity:.75}
.weq{flex:none}
.wsec{margin:16px 2px 8px;padding-top:10px;border-top:2px solid rgba(201,162,74,.35);font:800 18px/1 var(--display);color:#ffe08a}
.wgrid.rd{grid-template-columns:repeat(3,1fr)}
.wgrid.rd .wtile{aspect-ratio:auto;height:78px}
.wrfoot{display:flex;flex-direction:column;align-items:center;gap:6px;padding-top:8px;flex:none}
.wrfoot:empty{display:none}
.wrfoot .wnote{text-align:center;margin:0}
.wbeat{margin:2px 0 8px;padding:7px 10px;border-left:3px solid #c9a24a;border-radius:0 10px 10px 0;background:rgba(15,18,39,.75);font-size:14.5px;line-height:1.3;color:#e6e2d4}
.wbeat b{color:#ffe08a}.wbeat i{color:var(--mist);font-style:normal}
.wcrown{display:flex;align-items:flex-start;gap:6px;margin-top:4px}.wcrown svg{width:18px;height:18px;flex:none}
.wspic{float:right;margin:-2px 0 4px 8px}.wspic .art{width:62px;height:62px;display:grid;place-items:center;border-radius:50%;border:3px solid var(--brass);overflow:hidden}.wspic .art svg{width:60%;height:60%}.wspic .art .cd{display:none}
.wpin .lmInfo h4{font-size:16px;margin:8px 0 4px}.wpin .lmInfo .beat{font-size:14px}.wpin .lmr{font-size:13.5px;line-height:1.28;margin:0 0 6px;color:#e6e2d4}.wpin .lmr em{color:#ffe08a;font-style:normal;font-weight:800}
body.dead .warena{border-color:#4a0c0e;box-shadow:inset 0 0 0 2px rgba(255,90,74,.55),0 6px 0 rgba(0,0,0,.4)}
body.dead .wchip{background:rgba(22,7,10,.92);border-color:#4a1a20}
body.dead .wchip.on{background:linear-gradient(#ffb0a2,#c81e24);border-color:#4a0c0e;color:#fff}
body.dead .wsec,body.dead .wbeat b{color:#ff5a4a}body.dead .wbeat{border-left-color:#ff5a4a;background:rgba(22,7,10,.8)}`;document.head.appendChild(st)})();

Lang.add(String.raw`
;; the War Room (0505u-warroom.js)
War Room
战备室

War Room ›
战备室 ›

Back to the road
返回关卡

Stars you can spend
可用的星星

Towers
塔

Heroes
英雄

Hero
英雄

Spells
法术

Win Greenwood Vale on a clear day to open twin towers with stars.
赢下绿林谷的晴天关后，就能用星星解锁孪生塔。

Equip one tower of each pair. Open a twin with stars, in any order: the next costs 3 stars.
每对塔装备一座。用星星解锁孪生塔，顺序自选：下一座要 3 颗星。

Equip one tower of each pair. Every twin is open.
每对塔装备一座。所有孪生塔都已解锁。

Equipped
已装备

Tap to equip
点击装备

to open
解锁

Closed
未开放

The {}'s twin: it does the same job the other way. Equip one of the two.
{}的孪生塔：用另一种方式做同样的事。两座里装备一座。

Equip
装备

Open for
解锁：

Win Greenwood Vale first
先赢下绿林谷

You need 2 more stars. Stars come from every trial of every road.
还差 2 颗星。每条路的每个试炼都能赢星星。

You need 1 more star. Stars come from every trial of every road.
还差 1 颗星。每条路的每个试炼都能赢星星。

One hero goes into battle with you. Each road you win opens another.
每场战斗带一位英雄。每赢一条路就多开一位。

Chosen
已选择

Choose
选择

Win {} to open
赢下{}后开放

Win {}
赢下{}

Spells come from omens in battle: twice a road the sky offers three, and you keep one. Your two favorites are always among them.
法术来自战斗中的预兆：每条路两次，天空给出三个法术，你选一个。你的两个偏好法术一定在其中。

Favorite: take it off
偏好：取消

Make it a favorite
设为偏好

Favorites: {}. Two at most: a third takes the place of the first.
偏好：{}。最多两个：选第三个会替换第一个。

No favorites yet. Two at most.
还没有偏好。最多两个。

Opens when {} is won.
赢下{}后开放。

A spell not yet opened
尚未开放的法术

once a road
每条路一次

recharges in 40 seconds
40 秒充能

2 merit
2 功勋

Merit
功勋
`);
Lang.add(String.raw`
;; words changed elsewhere for the War Room (05-ui.js, head.html, 0505g-cards.js)
A twin not yet opened
尚未解锁的孪生塔

Open it with stars in the War Room, then equip it there.
在战备室里用星星解锁，然后在那里装备。

You have 7 stars: open a twin tower in the War Room.
你有 7 颗星：可以在战备室解锁一座孪生塔。

Seven banners. Each opens with one favor, then forks: swear to one path or the other. Favors are paid in Merit: one for every star you win.
七面旗。每面旗先开一个恩惠，然后分岔：选一条路线。恩惠用功勋购买：每赢一颗星得一点功勋。

Equip it in the War Room, in place of the {}.
在战备室里装备它，替换{}。
`);
Lang.add(String.raw`
;; the War Room's words
Equip one of each pair. A twin costs 3 stars now, in any order.
每对装备一座。现在解锁一座孪生塔要 3 颗星，顺序自选。

Equip one of each pair. Every twin is open.
每对装备一座。所有孪生塔都已解锁。

Tap an icon: the abilities of its two final forms.
点图标：查看两种最终形态的能力。

Equipped towers
已装备的塔

Your hero
你的英雄

Favorites
偏好法术

Tap Q, E or R: the hero's skills.
点 Q、E 或 R：查看英雄技能。

Q: aimed, it recharges
Q：指向施放，会充能

E: the hero skill
E：英雄技能

R: costs gold
R：花费金币

In the dead world: {}.
亡者世界里：{}。

Take it off
取消偏好

Towers, hero and spells
塔、英雄和法术

9 waves
9 波

{} · the {}'s twin
{}·{}的孪生塔

one road in and a goat track
一条路进，外加一条山羊小道

two roads in and a goat track
两条路进，外加一条山羊小道
`);
