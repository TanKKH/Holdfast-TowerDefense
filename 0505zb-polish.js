/* ================= new-thing card as a pinned note, louder wave horn, Settings with pictures =================
   card: a new enemy, tower or pair of final forms shows on a small vellum note (bone and dried blood in the dead world) with a ribbon, a framed
   picture, facts and how to beat it; it unrolls in steps and the battle waits for it (the road's own things keep their info cards, 0505z-intro.js).
   horn: SFX.wave at 2.1x volume. Settings: an icon tile per row, pictures on the options, and Graphics as four thumbnails of one moment
   (GFX_PICS, 0505zc-gfxpics.js; the dead world has its own) */

/* ---------- the horn ---------- */
SFX.wave=()=>{if(!SFX.play('wave',null,{vol:2.1})&&SFX.fb&&SFX.fb.horn)SFX.fb.horn()};

/* ---------- the card ---------- */
const NK_RIB={foe:'New enemy!',twin:'New tower!',forms:'Final forms!'};
{const n0=ncNext;ncNext=function(){const it=NCARD.q[0];if(!it||!(it.foe||it.twin||it.forms))return n0.apply(this,arguments);
  const w=typeof rbCardReset==='function'?rbCardReset():ncWrap();NCARD.q.shift();NCARD.open=it;if(!ncCamp()&&G.mode==='play'&&!G.paused){G.paused=true;NCARD.held=true}
  {const s=ncSeen();if(s&&(it.forms||it.twin)){s[it.forms?'tc:f:'+it.forms:'tc:t:'+it.twin]=1;Save.store()}}
  const E=(tag,cls,html,par)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;if(par)par.appendChild(e);return e};
  const card=E('div','nkc'+(it.forms?' two':'')),kind=it.foe?'foe':it.twin?'twin':'forms';E('div','nkr',LT(NK_RIB[kind]),card);for(const k of['tr','bl','br'])E('i','nkx '+k,null,card);   /* no stud at the top-left: the ribbon covers that corner */
  const body=E('div','nkb',null,card);let n=0;const line=(tag,cls,html,par)=>{const e=E(tag,cls,html,par);e.style.setProperty('--d',(.42+.07*n++)+'s');e.classList.add('nkl');return e};
  if(it.foe){const k=it.foe,D=EDEF(k),S=150,z=Math.min(Math.min(S/36,(S*.78)/(D.h/1.2+(D.boss?16:k==='sapper'?16:6)))*(D.sc||1),S*.9/(D.r/1.2/(D.sc||1)*3.8));
    const f=E('div','nkf',null,body);f.appendChild(UI.live(S,(c,t)=>{const q=t%3.6,a=!D.fly&&!D.sap&&D.dmg&&q>2.7?(q-2.7)/.9:0;c.translate(S*.46,S*(D.fly?.52:.9)+(D.fly?Math.sin(t*3)*4:0));c.scale(z,z);EART(k)(c,a?0:t*5,a,t,Object.assign({tint:'#6f9d4e'},hordePose(k,t)))}));
    const tx=E('div','nkt',null,body);line('h3','',D.name,tx);line('p','',D.trait,tx);
    const st=[];if(D.fly)st.push('flies, cannot be held');if((D.spd||0)>=58)st.push('very fast');if(D.armor)st.push(`<b>${Math.round(D.armor*100)}%</b> armor`);if(D.mres)st.push(`<b>${Math.round(D.mres*100)}%</b> magic resistance`);
    if(typeof weakChip==='function'&&weakChip(D))st.push(weakChip(D));if(D.torch)st.push('sets towers <b>burning</b>');
    st.push(`pays <b>${Math.round(D.gold*((G.mod&&G.mod.bounty)||1))}</b> gold`);st.push(D.lives>50?'the road is lost if he gets through':`costs <b>${D.lives}</b> ${D.lives>1?'lives':'life'} if it gets through`);
    const ul=E('ul','nks',null,tx);for(const x of st){const zh=LT('<li>'+x+'</li>'),v=/^<li>[\s\S]*<\/li>$/.test(zh)?zh.slice(4,-5):LT(x);line('li','',v,ul)}   /* the Chinese table has these with their <li> (0505g's chips) */
    const bt=DEAD&&DBEAT[k]||(BEAT[k]?DWT(BEAT[k]):'');if(bt)line('p','nkh',`<b>${LT('How to beat it.')}</b> ${bt}`,tx)}
  else if(it.twin){const k=it.twin,D=TOWERS[k];const f=E('div','nkf',null,body);f.appendChild(towerIcon(k,1,130));const tx=E('div','nkt',null,body);
    line('h3','',NM(D,0),tx);line('div','nkrole',DWT(D.role),tx);line('p','',TDESC(D),tx);if(typeof dmgChip==='function'&&dmgChip(k))line('ul','nks',LT(dmgChip(k)),tx);
    line('p','nkh',LT(`Equip it in the War Room, in place of the ${NM(TOWERS[twinOf(k)],0)}.`),tx)}
  else{const k=it.forms,D=TOWERS[k];const tx=E('div','nkt',null,body);line('h3','',NM(D,0),tx);const row=E('div','nkff',null,tx);
    for(const br of['a','b']){const c=line('div','nkfc',null,row);const f=E('div','nkf sm',null,c);f.appendChild(towerIcon(k,3,96,br));E('b','',br==='b'?ALTN(D):NM(D,2),c);E('p','',DWT(br==='b'?D.alt.up:D.up[2]),c)}
    line('p','nkh',LT(`Upgrade a ${NM(D,1)} to choose one.`),tx)}
  const b=E('button','nko',LT('OK!'),card);b.style.setProperty('--d',(.5+.07*n)+'s');b.onclick=ev=>{ev.stopPropagation();SFX.click();ncNext()};
  if(NCARD.q.length)E('span','nkn',`1 / ${NCARD.q.length+1}`,card);
  w.classList.add('nkw');w.innerHTML='';w.appendChild(card);w.hidden=false;try{SFX.whoosh()}catch(e){}try{b.focus({preventScroll:true})}catch(e){}}}

/* ---------- Settings: a picture for every row, the graphics as pictures ---------- */
const ST_INK='#2b2130',ST_SVG=b=>`<svg viewBox="0 0 24 24" fill="none" stroke="${ST_INK}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${b}</svg>`;
const ST_ICO={
  'Language · 语言':ST_SVG('<path d="M3 5h11v8H8l-3 3v-3H3z" fill="#fff6d6"/><path d="M10 10h11v8h-2v3l-3-3h-6z" fill="#7fc4e6"/><path d="M6 8h5M8.5 7v4" stroke-width="1.4"/>'),
  'Sound effects':ST_SVG('<path d="M4 9h4l5-4v14l-5-4H4z" fill="#ffd24d"/><path d="M16 9a4 4 0 010 6M18.5 6.5a7.5 7.5 0 010 11"/>'),
  'Music':ST_SVG('<path d="M9 18V6l10-2v12" fill="none"/><circle cx="6.5" cy="18" r="2.6" fill="#e8574b"/><circle cx="16.5" cy="16" r="2.6" fill="#e8574b"/>'),
  'Graphics':ST_SVG('<rect x="3" y="5" width="18" height="14" rx="2" fill="#7fc4e6"/><path d="M3 16l5-5 4 4 3-3 6 6" fill="#6fae4a"/><circle cx="16" cy="9" r="1.8" fill="#ffd24d"/>'),
  'Frame rate':ST_SVG('<path d="M4 17a8 8 0 1116 0" fill="#fff6d6"/><path d="M12 17l4-6"/><circle cx="12" cy="17" r="1.6" fill="'+ST_INK+'"/>'),
  'Frame counter':ST_SVG('<circle cx="12" cy="13" r="7.5" fill="#fff6d6"/><path d="M12 13V9M10 3h4M12 3v2.5"/>'),
  'Button size':ST_SVG('<circle cx="7" cy="16" r="2.4" fill="#ffd24d"/><circle cx="14.5" cy="12" r="5.2" fill="#ffd24d"/>'),
  'Almanac':ST_SVG('<path d="M4 5c3-1 5-1 8 1 3-2 5-2 8-1v13c-3-1-5-1-8 1-3-2-5-2-8-1z" fill="#fff6d6"/><path d="M12 6v13"/>'),
  'Small map':ST_SVG('<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z" fill="#a8d878"/><path d="M9 4v14M15 6v14"/>'),
  'Full screen':ST_SVG('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" stroke-width="2.2"/>'),
  'Benchmark':ST_SVG('<path d="M6 21V4" /><path d="M6 4h12l-3 4 3 4H6" fill="#e8574b"/>'),
  'Promo code':ST_SVG('<path d="M3 8a2 2 0 002-2h14a2 2 0 002 2v2a2 2 0 000 4v2a2 2 0 00-2 2H5a2 2 0 00-2-2v-2a2 2 0 000-4z" fill="#ffd24d"/><path d="M9 6v12" stroke-dasharray="2 2"/>'),
  'Reset progress':ST_SVG('<path d="M12 3l10 18H2z" fill="#f08a7c"/><path d="M12 9v5"/><circle cx="12" cy="17.5" r="1" fill="'+ST_INK+'"/>'),
  'About Holdfast':ST_SVG('<circle cx="12" cy="12" r="9" fill="#7fc4e6"/><path d="M12 11v6"/><circle cx="12" cy="7.5" r="1.2" fill="'+ST_INK+'"/>')};
const ST_BARS=n=>`<svg class="sbar" viewBox="0 0 20 14">${[0,1,2,3].map(i=>`<rect x="${i*5}" y="${10-i*3}" width="3.4" height="${4+i*3}" rx="1" class="${i<n?'lit':''}"/>`).join('')}</svg>`;
const ST_OPT={
  'Sound effects':{'Off':0,'25%':1,'50%':2,'75%':3,'100%':4},
  'Music':{'On':'<svg class="sopt" viewBox="0 0 16 16"><path d="M6 12V3l7-1.5v9" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="4.3" cy="12" r="2" fill="currentColor"/><circle cx="11.3" cy="10.5" r="2" fill="currentColor"/></svg>',
           'Off':'<svg class="sopt" viewBox="0 0 16 16"><path d="M6 12V3l7-1.5v9" fill="none" stroke="currentColor" stroke-width="1.6" opacity=".5"/><path d="M2 2l12 12" stroke="currentColor" stroke-width="1.8"/></svg>'},
  'Button size':{'Normal':'<i class="sdot" style="--s:7px"></i>','Large':'<i class="sdot" style="--s:10px"></i>','Extra large':'<i class="sdot" style="--s:13px"></i>'},
  'Frame rate':{0:'<svg class="sopt" viewBox="0 0 16 16"><path d="M3 13C3 6 8 3 14 3c0 6-3 11-10 10z" fill="currentColor" opacity=".85"/><path d="M3 13l6-6" stroke="#1a1e3b" stroke-width="1.3"/></svg>',
                1:'<svg class="sopt" viewBox="0 0 16 16"><path d="M2 12a6 6 0 1112 0" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M8 12l3-4" stroke="currentColor" stroke-width="1.7"/></svg>',
                2:'<svg class="sopt" viewBox="0 0 16 16"><path d="M9 1L3 9h4l-1 6 6-8H8z" fill="currentColor"/></svg>'}};
const GFX_SAY=['Plain, and the fastest','Glow','Light, water and mist','Everything, with a film look'];
const stKey=t=>{t=(t||'').trim();for(const k in ST_ICO)if(t===k||t===LT(k))return k;return null};
function stDress(){const box=$('setRows');if(!box)return;for(const r of box.querySelectorAll('.srow')){if(r.querySelector('.sic'))continue;const l=r.querySelector('.sl');if(!l)continue;
    const k=stKey(l.firstChild&&l.firstChild.nodeType===3?l.firstChild.nodeValue:l.textContent);if(!k)continue;const ic=document.createElement('span');ic.className='sic';ic.innerHTML=ST_ICO[k];r.insertBefore(ic,r.firstChild);r.dataset.st=k;
    const O=ST_OPT[k],seg=r.querySelector('.seg');if(O&&seg)[...seg.children].forEach((b,i)=>{const t=b.textContent.trim(),en=Object.keys(O).find(x=>x===t||LT(x)===t),v=k==='Frame rate'?O[i]:en!=null?O[en]:null;if(v==null)return;
      b.insertAdjacentHTML('afterbegin',typeof v==='number'?ST_BARS(v):v);b.classList.add('sopt2')});
    if(k==='Graphics'&&seg&&typeof GFX_PICS!=='undefined')stGfx(r,seg)}}
function stGfx(r,seg){const no=!GFX.probe(),cur=no?0:GFX.level(),g=document.createElement('div');g.className='sgfx';r.classList.add('sgfxr');
  GFX.NAMES.forEach((nm,i)=>{const b=document.createElement('button');b.className='sgc'+(i===cur?' on':'');b.disabled=no&&i>0;const src=GFX_PICS[(DEAD?'dead':'live')+i];
    b.innerHTML=`<span class="sgi"><img alt="" src="${src}"></span><b>${LT(nm)}</b><small>${LT(GFX_SAY[i])}</small>`;b.onclick=()=>{if(i===cur)return;SFX.unlock();GFX.set(i);SFX.click();drawSet()};g.appendChild(b)});
  seg.replaceWith(g)}
queueMicrotask(()=>{const d0=drawSet;drawSet=function(){const r=d0.apply(this,arguments);const go=()=>{try{stDress()}catch(e){console.error(e)}};go();queueMicrotask(go);return r}});   /* again once the outer wrappers have added their rows */

(()=>{const st=document.createElement('style');st.textContent=`
#ncCard.nkw{background:rgba(8,10,24,.22)}
.nkc{zoom:var(--z);position:relative;width:640px;max-width:92vw;padding:30px 30px 22px 26px;color:#3a2613;border-radius:6px;
  background:radial-gradient(120% 90% at 30% 20%,#fbf0d4,#ecd6a4 70%,#dcbf83);border:3px solid #6b4a2a;
  box-shadow:0 0 0 2px #f6e6bd inset,0 0 0 5px rgba(107,74,42,.35) inset,0 10px 0 rgba(0,0,0,.35),0 18px 40px rgba(0,0,0,.35);
  transform-origin:50% 40%;animation:nkOpen .5s cubic-bezier(.2,1.25,.35,1) both}
.nkc::before{content:'';position:absolute;inset:7px;border:1.5px dashed rgba(107,74,42,.4);border-radius:3px;pointer-events:none}
.nkx{position:absolute;width:18px;height:18px;background:radial-gradient(circle at 35% 30%,#ffe9a8,#c9962e 60%,#6d4b0c);border:2px solid #4a3010;border-radius:4px}
.nkx.tr{right:-8px;top:-8px}.nkx.bl{left:-8px;bottom:-8px}.nkx.br{right:-8px;bottom:-8px}
.nkr{position:absolute;left:-14px;top:-22px;padding:8px 26px 10px 22px;font:800 25px/1 var(--display);letter-spacing:.5px;color:#ffe9a8;text-shadow:0 2px 0 #4a0c0a;
  background:linear-gradient(#c8443a,#962a22);border:2px solid #4a0c0a;clip-path:polygon(0 0,100% 0,93% 50%,100% 100%,0 100%);transform:rotate(-3deg);transform-origin:0 50%;
  z-index:2;box-shadow:0 4px 0 rgba(0,0,0,.3);animation:nkRib .45s cubic-bezier(.2,1.4,.4,1) .22s both}
.nkb{display:flex;gap:20px;align-items:flex-start}
.nkf{position:relative;flex:none;width:156px;height:156px;border-radius:10px;overflow:hidden;border:4px solid #8a6324;
  background:radial-gradient(90% 70% at 50% 80%,#b6c47a,#7f9a4e 60%,#56703a);box-shadow:0 0 0 2px #f6e6bd,0 4px 0 rgba(0,0,0,.3);animation:nkPop .4s cubic-bezier(.2,1.5,.4,1) .3s both}
.nkf canvas{display:block;width:100%;height:100%}
.nkf::after{content:'';position:absolute;inset:-20%;background:linear-gradient(105deg,transparent 40%,rgba(255,255,240,.55) 50%,transparent 60%);transform:translateX(-120%);animation:nkGleam .9s ease-out .75s both;pointer-events:none}
.nkf.sm{width:110px;height:110px;margin:0 auto 6px}
.nkt{flex:1;min-width:0;text-align:left}
.nkt h3{margin:2px 0 4px;font:800 34px/1 var(--display);color:#5a2a10}
.nkt p{margin:0 0 8px;font-size:16.5px;line-height:1.28;font-weight:600}
.nkrole{font-weight:800;color:#8a3a20;margin-bottom:4px}
.nks{margin:0 0 8px;padding:0;list-style:none;display:flex;flex-direction:column;gap:2px}
.nks li{position:relative;padding-left:16px;font-size:15px;font-weight:800;color:#a8321d;text-transform:uppercase;letter-spacing:.3px}
.nks li::before{content:'';position:absolute;left:0;top:.55em;width:9px;height:3px;border-radius:2px;background:#a8321d}
.nks li b{color:#5a1408}
.nkh{font-size:14.5px!important;font-weight:600!important;color:#4a3420;padding:6px 10px;border-radius:6px;background:rgba(107,74,42,.12)}
.nkh b{color:#5a2a10}
.nkff{display:flex;gap:12px}.nkfc{flex:1;text-align:center;padding:6px 8px 2px;border-radius:8px;background:rgba(107,74,42,.1)}
.nkfc b{display:block;font:800 21px/1.05 var(--display);color:#5a2a10;margin-bottom:3px}.nkfc p{font-size:14px!important}
.nkl{animation:nkLine .32s ease-out var(--d) both}
.nko{position:absolute;right:22px;bottom:-22px;min-width:110px;padding:9px 22px 11px;font:800 24px/1 var(--display);color:#ffe08a;letter-spacing:.5px;cursor:pointer;
  background:linear-gradient(#2f3566,#1a1e3b);border:3px solid #c9a24a;border-radius:10px;box-shadow:0 4px 0 #0c0e1e;animation:nkPop .35s cubic-bezier(.2,1.6,.4,1) var(--d) both}
.nko:focus{outline:none}.nko:hover{filter:brightness(1.15)}.nko:active{transform:translateY(2px);box-shadow:0 2px 0 #0c0e1e}
.nkn{position:absolute;left:24px;bottom:8px;font-size:13px;font-weight:800;color:#8a6a44}
.nkc.two .nkb{display:block}
body.dead .nkc{color:#2a1210;background:radial-gradient(120% 90% at 30% 20%,#e8dcc4,#cdb894 70%,#a8916a);border-color:#3a0709}
body.dead .nkc::before{border-color:rgba(90,10,14,.45)}
body.dead .nkr{background:linear-gradient(#7a0e12,#4a0609);color:#e8dcc4}
body.dead .nkf{border-color:#5a0a0e;background:radial-gradient(90% 70% at 50% 80%,#7a3a34,#4a1a1c 60%,#2a0a0e)}
body.dead .nkt h3,body.dead .nkfc b{color:#5e0a0e}body.dead .nks li,body.dead .nks li::before{color:#7a0e12}body.dead .nks li::before{background:#7a0e12}
body.dead .nko{background:linear-gradient(#3a0c10,#16070a);border-color:#ff5a4a;color:#ffd0c0;box-shadow:0 4px 0 #0a0203}
@keyframes nkOpen{0%{transform:scale(.55,.04) rotate(-3deg);opacity:0}45%{transform:scale(1.03,.5) rotate(-1deg);opacity:1}100%{transform:none}}
@keyframes nkRib{from{transform:translate(-30px,-26px) rotate(-16deg);opacity:0}}
@keyframes nkPop{from{transform:scale(.3);opacity:0}}
@keyframes nkLine{from{transform:translateX(14px);opacity:0}}
@keyframes nkGleam{to{transform:translateX(120%)}}
@media (prefers-reduced-motion:reduce){.nkc,.nkr,.nkf,.nkf::after,.nkl,.nko{animation:none}}

#setRows .srow{flex-wrap:wrap;row-gap:6px;gap:12px;padding-left:10px;background:linear-gradient(#1a1e3b,#12152b);box-shadow:inset 0 1px 0 rgba(255,255,255,.06)}
#setRows .srow .sl{flex:1 1 230px}#setRows .srow>.seg,#setRows .srow>.btn,#setRows .srow>input{margin-left:auto}
.srow .sic{flex:none;display:grid;place-items:center;width:44px;height:44px;border-radius:12px;background:radial-gradient(circle at 35% 28%,#ffe9a8,#c9962e 72%);border:2px solid #6d4b0c;box-shadow:0 3px 0 #3a2806,inset 0 1px 0 rgba(255,255,255,.5)}
.srow .sic svg{width:28px;height:28px}
#setRows .seg{border-radius:12px;border:2px solid #0b0d1f;background:#0b0d1f;box-shadow:inset 0 2px 4px rgba(0,0,0,.5);gap:2px;padding:2px}
#setRows .seg button{border-radius:9px;border:0!important;background:#1d2244;color:#cfd4f0;display:inline-flex;align-items:center;gap:6px;transition:background .12s}
#setRows .seg button:hover:not(:disabled):not(.on){background:#283063}
#setRows .seg button.on{background:linear-gradient(#ffe7a0,#c99a3a);color:#2a1c05;box-shadow:0 2px 0 #6d4b0c,inset 0 1px 0 rgba(255,255,255,.6)}
.seg .sbar{width:18px;height:13px}.seg .sbar rect{fill:currentColor;opacity:.28}.seg .sbar rect.lit{opacity:1}
.seg .sopt{width:15px;height:15px}
.seg .sdot{display:inline-block;width:var(--s);height:var(--s);border-radius:50%;background:currentColor}
.srow.sgfxr{flex-wrap:wrap}
.srow.sgfxr .sl{flex:1 1 calc(100% - 70px)}
.sgfx{flex:1 1 100%;display:grid;grid-template-columns:repeat(auto-fit,minmax(118px,1fr));gap:8px;margin:2px 0 4px;zoom:var(--zs)}
.sgc{display:flex;flex-direction:column;align-items:center;gap:2px;padding:5px 5px 7px;border-radius:12px;border:2px solid #333a6c;background:#0f1227;color:#cfd4f0;cursor:pointer;text-align:center;transition:transform .12s,border-color .12s}
.sgc:hover:not(:disabled){transform:translateY(-2px);border-color:#6d75b8}
.sgc .sgi{display:block;width:100%;aspect-ratio:16/9;border-radius:8px;overflow:hidden;background:#000}
.sgc img{display:block;width:100%;height:100%;object-fit:cover}
.sgc b{font:800 16.5px/1.1 var(--ui);margin-top:3px}.sgc small{font-size:12.5px;line-height:1.15;color:var(--mist);font-weight:600}
.sgc.on{border-color:#ffd24d;background:linear-gradient(#2e2a14,#141226);box-shadow:0 0 0 2px rgba(255,210,77,.35),0 0 18px rgba(255,210,77,.25)}
.sgc.on b{color:#ffe08a}
.sgc:disabled{opacity:.35;cursor:default}
body.dead #setRows .srow{background:linear-gradient(#22090d,#140609)}
body.dead #setRows .seg button{background:#2a0c10;color:#e6c8c0}body.dead #setRows .seg button.on{background:linear-gradient(#ffb0a2,#c81e24);color:#fff;box-shadow:0 2px 0 #4a0c0e}
body.dead .srow .sic{background:radial-gradient(circle at 35% 28%,#f0e2c8,#a8916a 72%);border-color:#4a141a}
body.dead .sgc{background:#16070a;border-color:#4a141a}body.dead .sgc.on{border-color:#ff5a4a;background:linear-gradient(#3a0c10,#16070a)}body.dead .sgc.on b{color:#ff9b8c}`;document.head.appendChild(st)})();

Lang.add(String.raw`
New enemy!
新敌人！

New tower!
新塔！

Final forms!
最终形态！

OK!
好！

very fast
速度很快

Plain, and the fastest
朴素，最快

Glow
辉光

Light, water and mist
光影、水面与雾气

Everything, with a film look
全部效果，电影质感
`);
