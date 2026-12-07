/* ================= two banners on the screen =================
   Everything here is drawn, never simulated: the friend's purse (tap it: send 25 / 50 / 100 / half, or say one of twelve phrases), Chip in on a friend's
   tower card, a ring in its seat's colour under every tower and the zone's tint on the sites, both hands on the drum and on Fast, the pings (hold anywhere:
   a ring of six) and the phrases, drawn in each phone's own language from ids, the coin cart that rolls from giver to taker, the friend's name under their
   hero, and the ledger on the end screen. Nothing here touches the dice: it runs outside the beats, or inside an order that changes nothing in the battle
   (ORDERS.ping / ORDERS.say in 0505-banners.js call plPing / plSay here). Alone, none of it shows. */
const PLC=['#3b8cff','#ff9420','#8fd36a','#d96bd9'],PLC_RGB=['59,140,255','255,148,32','143,211,106','217,107,217'];
const PINGS=['Hold here','Danger','Build here','Need gold','Thanks','Well done'];
const PHRASES=['Save for the boss',"I'll hold the left","I'll hold the right",'Sell and rebuild?','Call it early?','Wait for me','A Moonwell here?','Watch the gate','Good hold','Sorry!','Go, go!','Let them come'];
const CU={pings:[],says:[],carts:[],tl2:null,menu:null,ring:null,press:null,block:false,cache:{},told:false};
const cuOn=()=>typeof plCoop==='function'&&plCoop()&&(G.mode==='play');
const plOther=()=>{if(!G.players)return null;const me=G.me|0;for(let k=0;k<G.players.length;k++)if(k!==me)return k;return null};
const plName=k=>{const p=typeof plOf==='function'?plOf(k):null;return p&&p.name?p.name:(k===(G.me|0)?'You':'Friend')};
const cuHeroOf=k=>(G.heroes||[])[k]||null;
/* ---------- the hooks the sim calls (0505-banners.js) ---------- */
const cuMine=seat=>seat===(G.me|0)&&!window.HF_WATCH;
function plPing(seat,i,x,y,w){CU.pings.push({seat,i,x,y,w:w||null,at:performance.now()});if(CU.pings.length>6)CU.pings.shift();if(!cuMine(seat)){if(SFX.chime)SFX.chime();else if(SFX.tap)SFX.tap()}else SFX.click()}
function plSay(seat,i,w){CU.says=CU.says.filter(s=>s.seat!==seat||(seat<0&&s.w!==w));CU.says.push({seat,i,w:w||null,at:performance.now()});if(!cuMine(seat)&&SFX.tap)SFX.tap()}
function plGift(from,to,n,t){const a=cuHeroOf(from),b=t||cuHeroOf(to);if(a&&b)CU.carts.push({x0:a.x,y0:a.y-40,x1:b.x,y1:b.y-40,n,col:PLC[from],at:performance.now()});try{cuEls();const id=to===(G.me|0)?'pGold':'pGold2';if(UI.bump&&$(id))UI.bump(id)}catch(e){}}
function plHands(seat){if(window.HF_WATCH||window.HF_CHRON)return;if(seat===(G.me|0))note('Waiting for your friend to call the wave');else note('Your friend is ready for the next wave')}
/* ---------- the screen ---------- */
{const css=document.createElement('style');css.textContent=`
.tl2{position:absolute;left:16px;top:62px;display:flex;gap:10px;align-items:center}
#pGold2{border-color:#ff9420;cursor:pointer;padding-left:6px}#pGold2 canvas{width:28px;height:28px;border-radius:50%;border:2px solid #2b2130;flex:none}#pGold2 .nm{font-size:14px;color:var(--mist);max-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:700}
#pGold2.b{border-color:#3b8cff}
#giftMenu{position:absolute;left:16px;top:112px;z-index:7;background:#1d1a2e;border:2px solid var(--brass);border-radius:12px;padding:10px;display:grid;gap:8px;min-width:250px;max-width:330px}
#giftMenu h4{margin:0;font-size:14px;color:var(--mist);font-weight:700}#giftMenu .row{display:flex;gap:6px;flex-wrap:wrap}#giftMenu .btn{min-width:0;height:36px;padding:0 12px;font-size:15px}
#giftMenu .ph{display:grid;grid-template-columns:1fr 1fr;gap:4px}#giftMenu .ph .btn{font-size:13px;height:30px;padding:0 8px;text-align:left}
.hands{display:inline-flex;gap:4px;margin-left:6px;align-items:center;pointer-events:none}.hands i{width:12px;height:12px;border-radius:50%;border:2px solid #2b2130;background:#3a3a44;display:block;opacity:.55}.hands i.on{opacity:1;box-shadow:0 0 6px 2px rgba(255,220,120,.55)}
#handsFast{position:absolute;right:66px;top:60px}#handsNext{margin-left:0;margin-right:4px}
#pingRing{position:absolute;z-index:8;width:0;height:0}#pingRing button{position:absolute;transform:translate(-50%,-50%);min-width:0;height:34px;padding:0 12px;font-size:14px;white-space:nowrap;border-radius:17px}
#pingRing .c{position:absolute;transform:translate(-50%,-50%);width:14px;height:14px;border-radius:50%;background:#ffe08a;border:2px solid #2b2130}
.ledger{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:0 0 18px;font-size:15px;text-align:left}.ledger .seat2{border:2px solid;border-radius:10px;padding:8px 12px;display:grid;gap:2px}.ledger .seat2 b.n{font-size:19px}.ledger .ttl{color:#e6c76e;font-weight:800;font-size:14px}
#menu .opt.chip .pr{color:#ffe08a}`;document.head.appendChild(css)}
function cuEls(){if(CU.tl2)return;const hud=$('hud');if(!hud)return;
  const tl2=document.createElement('div');tl2.className='tl2';tl2.hidden=true;tl2.innerHTML=`<div class="plaque" id="pGold2" title="Your friend's purse: tap to send gold"><span class="nm"></span><span id="vGold2">0</span></div>`;hud.appendChild(tl2);CU.tl2=tl2;
  const m=document.createElement('div');m.id='giftMenu';m.hidden=true;hud.appendChild(m);CU.menu=m;
  $('pGold2').onclick=()=>{SFX.unlock();SFX.click();if(m.hidden)cuGiftMenu();else m.hidden=true};
  const hn=document.createElement('span');hn.className='hands';hn.id='handsNext';hn.innerHTML='<i></i><i></i>';const nb=$('nextBox');if(nb)nb.insertBefore(hn,$('bNext'));
  const hf=document.createElement('span');hf.className='hands';hf.id='handsFast';hf.innerHTML='<i></i><i></i>';hud.appendChild(hf);
  const r=document.createElement('div');r.id='pingRing';r.hidden=true;hud.appendChild(r);CU.ring=r;
  document.addEventListener('pointerdown',ev=>{if(CU.ring&&!CU.ring.hidden&&!CU.ring.contains(ev.target))cuRingHide();if(CU.menu&&!CU.menu.hidden&&!CU.menu.contains(ev.target)&&ev.target.id!=='pGold2'&&!$('pGold2').contains(ev.target))CU.menu.hidden=true},true)}
function cuGiftMenu(){const m=CU.menu,o=plOther();if(!m||o==null||window.HF_WATCH||window.HF_CHRON)return;const me=plMe(),g=me?me.gold|0:0;
  m.innerHTML=`<h4>Send gold</h4><div class="row">${[25,50,100].map(n=>`<button class="btn sm" data-n="${n}" ${g<n?'disabled':''}>${n}</button>`).join('')}<button class="btn sm" data-n="half" ${g<2?'disabled':''}>Half</button></div><h4>Say</h4><div class="ph">${PHRASES.map((p,i)=>`<button class="btn ghost sm" data-s="${i}">${p}</button>`).join('')}</div>`;
  m.onclick=ev=>{const b=ev.target.closest('button');if(!b||b.disabled)return;SFX.click();
    if(b.dataset.n){const n=b.dataset.n==='half'?Math.floor((plMe().gold|0)/2):+b.dataset.n;if(n>0)plGiftSend(o,n);m.hidden=true;return}
    if(b.dataset.s!=null){simOrder({k:'say',i:+b.dataset.s});m.hidden=true}};m.hidden=false}
function cuTick(){cuEls();if(!CU.tl2)return;const on=cuOn();if(window.HF_WATCH||window.HF_CHRON){G.heroSel=false;G.cast=false}const hf=$('handsFast'),hn=$('handsNext');if(!on){CU.tl2.hidden=true;CU.menu.hidden=true;if(hf)hf.hidden=true;if(hn)hn.hidden=true;return}
  const o=plOther(),p=plOf(o),me=plMe();CU.tl2.hidden=false;if(hf)hf.hidden=false;if(hn)hn.hidden=false;
  if(p){const C=CU.cache;const pg=$('pGold2');if(C.nm!==p.name+'/'+o+'/'+p.hero){C.nm=p.name+'/'+o+'/'+p.hero;pg.querySelector('.nm').textContent=p.name||'Friend';pg.classList.toggle('b',o===0);const oc=pg.querySelector('canvas');if(oc)oc.remove();try{pg.prepend(heroPortrait(p.hero||'warden',28))}catch(e){}}
    const gv=String(p.gold|0);if(C.g!==gv){C.g=gv;$('vGold2').textContent=gv}
    /* both hands: on the drum (a call within ten seconds), on Fast (an ask) */
    const seats=[G.me|0,o];[hn,hf].forEach((el,j)=>{if(!el)return;const dots=el.querySelectorAll('i');seats.forEach((k,i)=>{const q=plOf(k);if(!q||!dots[i])return;const v=j?!!q.fast:(SIM.tick-q.call<=600);dots[i].style.borderColor=PLC[k];dots[i].style.background=v?PLC[k]:'#3a3a44';dots[i].classList.toggle('on',v)})});
    const bs=$('bSpeed');if(bs){bs.classList.toggle('on',G.speed>1);bs.classList.toggle('ask',!!(me&&me.fast))}}}
/* ---------- the ground: zone tints, owners' rings; the top: names, pings, phrases, the coin cart ---------- */
function cuGround(c,t){if(!cuOn())return;const me=G.me|0;c.save();c.lineCap='round';
  if(G.coop&&G.coop.zones!=='free')for(const p of G.plots){if(p.owner==null||p.tower||p.toll||p.rubble>0)continue;c.fillStyle=`rgba(${PLC_RGB[p.owner]},${p.owner===me?.17:.12})`;ell(c,p.x,p.y,32,14);c.fill()}
  for(const tw of G.towers){if(tw.dead||tw.owner==null||tw.def.temp||tw.ally)continue;c.strokeStyle=PLC[tw.owner];c.globalAlpha=tw.owner===me?.8:.65;c.lineWidth=2.2;c.setLineDash([7,5]);c.lineDashOffset=-t*8;ell(c,tw.x,tw.y+5,27,11.5);c.stroke();
    if(tw.chips&&tw.chips.length){c.setLineDash([]);for(const k of tw.chips){if(k===tw.owner)continue;c.strokeStyle=PLC[k];c.lineWidth=1.6;ell(c,tw.x,tw.y+5,32,14);c.stroke()}}}
  c.setLineDash([]);c.globalAlpha=1;for(const h of heroesLive()){if(h.owner===me)continue;c.strokeStyle=PLC[h.owner];c.globalAlpha=.6;c.lineWidth=2;c.setLineDash([5,4]);ell(c,h.x,h.y+3,20,8);c.stroke()}c.restore()}
function cuBubble(c,x,y,name,line,col){c.font='800 15px "Alegreya Sans","PingFang SC","Microsoft YaHei","Noto Sans SC",sans-serif';const w=Math.max(c.measureText(line).width,c.measureText(name).width)+26,h=name?46:30;
  c.fillStyle='rgba(18,14,32,.86)';c.strokeStyle=col;c.lineWidth=2;rr(c,x-w/2,y-h,w,h,9);c.fill();c.stroke();c.textAlign='center';c.fillStyle='#fff';c.fillText(line,x,y-10);
  if(name){c.font='700 12px "Alegreya Sans","PingFang SC","Microsoft YaHei","Noto Sans SC",sans-serif';c.fillStyle=col;c.fillText(name,x,y-28)}}
function cuTop(c,t){if(!cuOn())return;const me=G.me|0,now=performance.now();c.save();c.textAlign='center';c.lineJoin='round';
  for(const h of heroesAll()){if(!h||h.owner===me||h.dead)continue;c.font='800 13px "Alegreya Sans","PingFang SC","Microsoft YaHei","Noto Sans SC",sans-serif';c.strokeStyle='rgba(20,16,30,.9)';c.lineWidth=3.5;const nm=plName(h.owner);c.strokeText(nm,h.x,h.y+20);c.fillStyle=PLC[h.owner];c.fillText(nm,h.x,h.y+20)}
  CU.pings=CU.pings.filter(p=>now-p.at<4000);for(const p of CU.pings){const u=(now-p.at)/4000,col=p.seat<0?'#cfd6e0':PLC[p.seat];c.globalAlpha=u<.85?1:(1-u)/.15;const r=12+Math.sin(now/120)*2;c.strokeStyle=col;c.lineWidth=3;ell(c,p.x,p.y,r+(p.i===1?4:0),(r+(p.i===1?4:0))*.5);c.stroke();c.lineWidth=1.5;ell(c,p.x,p.y,r*2.2,r*1.1);c.stroke();
    cuBubble(c,p.x,p.y-22,cuMine(p.seat)?'':(p.w||plName(p.seat)),PINGS[p.i]||'',col)}
  CU.says=CU.says.filter(s=>now-s.at<4200);for(const s of CU.says){const u=(now-s.at)/4200;c.globalAlpha=u<.85?1:(1-u)/.15;if(s.seat<0){const q=camW(VW/2,96*(typeof UIZ==='number'?UIZ:1));cuBubble(c,q.x,q.y,s.w||'',PHRASES[s.i]||'','#cfd6e0');continue}   /* a watcher speaks from the top of the view */
    const h=cuHeroOf(s.seat);if(!h)continue;cuBubble(c,h.x,h.y-(h.def.top?h.def.top[0]:60)*1.12-34,cuMine(s.seat)?'':plName(s.seat),PHRASES[s.i]||'',PLC[s.seat])}
  CU.carts=CU.carts.filter(k=>now-k.at<3000);for(const k of CU.carts){const u=(now-k.at)/3000,x=lerp(k.x0,k.x1,u),y=lerp(k.y0,k.y1,u)-Math.sin(u*Math.PI)*60;c.globalAlpha=1;c.fillStyle='rgba(20,16,30,.35)';ell(c,x,y+10,10,4);c.fill();ell(c,x,y,8,8);fs(c,'#f4c542','#2b2130',1.6);c.fillStyle=k.col;ell(c,x,y,3.2,3.2);c.fill();
    c.font='800 14px "Alegreya Sans",sans-serif';c.strokeStyle='rgba(20,16,30,.9)';c.lineWidth=3;c.strokeText('+'+k.n,x,y-14);c.fillStyle='#ffe08a';c.fillText('+'+k.n,x,y-14)}
  c.restore()}
{const g0=kitGroundLive;kitGroundLive=function(c,t){const r=g0(c,t);try{cuGround(c,t)}catch(e){if(!cuGround.err){cuGround.err=1;console.error(e)}}return r}}
{const t0=kitTop;kitTop=function(c,t){t0(c,t);try{cuTop(c,t)}catch(e){if(!cuTop.err){cuTop.err=1;console.error(e)}}}}
/* ---------- the ping ring: hold anywhere ---------- */
function cuRingHide(){if(CU.ring){CU.ring.hidden=true;CU.ring.innerHTML=''}}
function cuRingShow(sx,sy,wx,wy){const r=CU.ring;if(!r)return;r.innerHTML='<i class="c"></i>'+PINGS.map((p,i)=>{const a=(-90+i*60)*Math.PI/180,d=74;return `<button class="btn sm" data-i="${i}" style="left:${Math.round(Math.cos(a)*d)}px;top:${Math.round(Math.sin(a)*d)}px">${p}</button>`}).join('');
  const z=typeof UIZ==='number'?UIZ:1;r.style.left=Math.max(110*z,Math.min(VW-110*z,sx))+'px';r.style.top=Math.max(60*z,Math.min(H-60*z,sy))+'px';r.hidden=false;
  r.onclick=ev=>{const b=ev.target.closest('button');if(!b)return;SFX.click();simOrder({k:'ping',i:+b.dataset.i,x:Math.round(wx),y:Math.round(wy)});cuRingHide()}}
queueMicrotask(()=>{if(typeof cv==='undefined')return;
  cv.addEventListener('pointerdown',ev=>{if(CU.press){clearTimeout(CU.press.t);CU.press=null}if(!cuOn()||G.paused||G.over||G.cast||G.heroSel||window.HF_CHRON)return;const s=stagePoint(ev);
    CU.press={id:ev.pointerId,sx:s.x,sy:s.y,t:setTimeout(()=>{const p=CU.press;CU.press=null;if(!p)return;if(!cuOn()||G.paused||G.over||G.cast||G.heroSel)return;const w=camW(p.sx,p.sy);CU.block=true;if(UI.closeMenu)UI.closeMenu();cuRingShow(p.sx,p.sy,w.x,w.y)},520)}});
  cv.addEventListener('pointermove',ev=>{const p=CU.press;if(!p||p.id!==ev.pointerId)return;const s=stagePoint(ev);if(Math.hypot(s.x-p.sx,s.y-p.sy)>9*(typeof UIZ==='number'?UIZ:1)){clearTimeout(p.t);CU.press=null}});
  for(const k of['pointerup','pointercancel'])cv.addEventListener(k,()=>{if(CU.press){clearTimeout(CU.press.t);CU.press=null}CU.block=false});   /* after ptrUp and its tap: the lift that ends a hold is still swallowed, nothing stays stuck */
  if(typeof kitTap==='function'){const kt0=kitTap;kitTap=function(){if(CU.block)return true;return kt0.apply(this,arguments)}}
  /* the tap that ends a hold is not a tap */
  if(typeof tap==='function'){const tp0=tap;tap=function(p,ev){if(CU.block){CU.block=false;return}return tp0.apply(this,arguments)}}
  /* Fast with two hands: the button asks for this seat; the battle runs fast when both ask */
  const bs=$('bSpeed');if(bs){const o0=bs.onclick;bs.onclick=function(){if(window.HF_WATCH||window.HF_CHRON)return;if(cuOn()){SFX.unlock();SFX.click();const me=plMe();G.speed=me&&me.fast?1:1.5;if(!(me&&me.fast)&&!(plOf(plOther())||{}).fast)note('Both of you must tap Fast');return}return o0?o0.apply(this,arguments):undefined}}
  /* the friend's tower: Chip in; the friend's site: not yours */
  const ot0=UI.openTower;UI.openTower=function(t){const r=ot0.apply(this,arguments);try{if(window.HF_WATCH||window.HF_CHRON){const m=$('menu');if(m)for(const b of m.querySelectorAll('button.opt')){b.classList.add('off');b.onclick=null}}else cuTowerCard(t)}catch(e){console.error(e)}return r};
  const ob0=UI.openBuild;UI.openBuild=function(plot){if(window.HF_WATCH||window.HF_CHRON){UI.closeMenu();return}if(cuOn()&&plot&&plot.owner!=null&&plot.owner!==(G.me|0)){UI.closeMenu();SFX.deny();note("That site is your friend's");return}return ob0.apply(this,arguments)};
  const tk0=UI.tick;UI.tick=function(){const r=tk0.apply(this,arguments);try{cuTick()}catch(e){if(!cuTick.err){cuTick.err=1;console.error(e)}}return r};
  const pl0=UI.play;UI.play=function(){const r=pl0.apply(this,arguments);CU.pings=[];CU.says=[];CU.carts=[];CU.cache={};cuRingHide();if(CU.menu)CU.menu.hidden=true;
    if(cuOn()&&UI.toast&&!window.HF_WATCH&&!window.HF_CHRON){try{UI.toast(heroPortrait((plOf(plOther())||{}).hero||'warden',56),'Two banners',"Hold anywhere to ping your friend. Tap your friend's purse to send gold. The drum and Fast need both of you.",'Playing together')}catch(e){}}return r};
  const en0=UI.end;UI.end=function(){cuRingHide();const r=en0.apply(this,arguments);try{cuLedger()}catch(e){console.error(e)}return r};
  const pa0=UI.pause;UI.pause=function(on){if(on)cuRingHide();return pa0.apply(this,arguments)}});
function cuTowerCard(t){if(!cuOn()||!t||t.owner==null||t.owner===(G.me|0))return;const menu=$('menu'),info=$('info');if(!menu||menu.hidden)return;
  for(const b of menu.querySelectorAll('button.opt')){const l=b.getAttribute('aria-label')||'';if(l==='Repair')continue;b.classList.add('off');b.onclick=()=>{SFX.deny();note("That tower is your friend's")}}
  const D=t.def,max=D.max||3,cost=t.lvl<max?D.cost[t.lvl]:0,me=plMe(),n=cost?Math.min(Math.floor(cost/2),me?me.gold|0:0):Math.min(50,me?me.gold|0:0);
  const b=document.createElement('button');b.className='opt chip';b.style.left='58px';b.style.top='52px';b.setAttribute('aria-label','Chip in');b.innerHTML=`<svg viewBox="0 0 24 24" width="30" height="30"><circle cx="12" cy="12" r="9.2" fill="#f4c542" stroke="#2b2130" stroke-width="1.7"/><circle cx="12" cy="12" r="5.6" fill="none" stroke="#a8791a" stroke-width="1.6"/></svg><span class="pr">${n>0?n:'—'}</span>`;
  b.onclick=()=>{if(n<=0){SFX.deny();return}SFX.click();plGiftSend(t.owner,n,t.id);UI.closeMenu()};menu.appendChild(b);
  if(info){const d=document.createElement('div');d.className='role';d.textContent="Your friend's tower. Chip in pays half of its next upgrade.";info.prepend(d);info.hidden=false}}
/* ---------- the ledger ---------- */
function cuLedger(){const box=$('endTally');if(!box)return;for(const o of box.parentNode.querySelectorAll('.ledger'))o.remove();if(!G.players||G.players.length<2)return;const P=G.players,S=P.map(p=>p.stats||{});
  const best=k=>{let bi=-1,bv=0;S.forEach((s,i)=>{if((s[k]|0)>bv){bv=s[k]|0;bi=i}});return bi};const T={kills:['The Spark',best('kills')],built:['The Builder',best('built')],repairs:['The Mason',best('repairs')],given:['The Purse',best('given')]};
  const l=document.createElement('div');l.className='ledger';l.innerHTML=P.map((p,i)=>{const s=S[i],tt=Object.values(T).filter(x=>x[1]===i).map(x=>x[0]);return `<div class="seat2" style="border-color:${PLC[i]}"><b class="n" style="color:${PLC[i]}">${(p.name||'').replace(/[&<>]/g,'')||(i===(G.me|0)?'You':'Friend')}</b>${tt.map(x=>`<span class="ttl">${x}</span>`).join('')}<span><b>${s.kills|0}</b> enemies felled</span><span><b>${s.built|0}</b> towers raised</span><span><b>${s.lost|0}</b> towers lost</span><span><b>${s.repairs|0}</b> repairs</span><span><b>${s.given|0}</b> gold given</span></div>`}).join('');
  box.after(l)}
if(typeof Lang!=='undefined'&&Lang.add)Lang.add(String.raw`
;; two banners on the screen (0506-coopui.js)
Hold here
守住这里

Danger
危险

Build here
在这里建

Need gold
需要金币

Thanks
谢谢

Well done
干得好

Save for the boss
留着打首领

I'll hold the left
我守左边

I'll hold the right
我守右边

Sell and rebuild?
卖了重建？

Call it early?
提前召唤？

Wait for me
等等我

A Moonwell here?
这里建月井？

Watch the gate
看住大门

Good hold
守得好

Sorry!
抱歉！

Go, go!
上，上！

Let them come
让他们来

Send gold
送金币

Half
一半

Say
说一句

Chip in
凑一份

Your friend's tower.
朋友的塔。

Chip in pays half of its next upgrade.
凑一份付它下次升级的一半。

Your friend's purse: tap to send gold
朋友的钱袋：点一下送金币

Your friend is ready for the next wave
朋友已准备好下一波

Waiting for your friend to call the wave
等朋友召唤下一波

Both of you must tap Fast
两人都按快进才生效

Two banners
两面旗

Playing together
一起玩

Hold anywhere to ping your friend.
长按任意处向朋友发信号。

Tap your friend's purse to send gold.
点朋友的钱袋送金币。

The drum and Fast need both of you.
战鼓和快进需要你们两个人。

Friend
朋友

You
你

repairs
次修理

gold given
送出的金币

The Spark
火花

The Builder
建造者

The Mason
石匠

The Purse
钱袋
`);
