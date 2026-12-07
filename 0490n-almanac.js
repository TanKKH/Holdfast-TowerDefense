/* ================= the Almanac: spells at work, hero skill buttons =================
   - A spell's page shows the spell at work on a stretch of road (spDemo): a few enemies walk in, the spell is aimed the way it is in battle (a finger
     taps the spot, the road, the enemy, or the spell's own button in the corner), and the battle's own picture of it (SPELL_ART) plays over them while
     they are held, blown back, struck, slowed, marked or met; then it starts again. Drawn every frame on the page's live canvas (UI.live), like the
     tower pages' reach strip. The numbers on it are the demo's own, only its look is the battle's.
   - A hero's page puts the battle's round button (blue Q, gold E, red R with its price, the same pictures, HK_ICON) beside each skill's lines. */

/* ---------- a hero's skills, with their buttons ---------- */
(function(){const st=document.createElement('style');st.textContent=`
.bookR .beat .hkbi{float:left;position:relative;width:46px;height:46px;margin:-2px 12px 6px -4px;border-radius:50%;display:grid;place-items:center;border:3px solid var(--brass2);box-shadow:0 3px 0 rgba(0,0,0,.4),inset 0 0 0 3px rgba(0,0,0,.25)}
.bookR .beat .hkbi svg{width:62%;height:62%}
.bookR .beat .hkbi.q{background:radial-gradient(circle at 38% 30%,#6fa8ff,#1d2f72 74%)}
.bookR .beat .hkbi.e{background:radial-gradient(circle at 38% 30%,#ffe38a,#a8701a 74%)}
.bookR .beat .hkbi.r{background:radial-gradient(circle at 38% 30%,#d65a4a,#5e1418 74%);border-color:#ffd24d}
.bookR .beat .hkbi .pr{position:absolute;left:50%;bottom:-12px;transform:translateX(-50%);display:flex;align-items:center;gap:2px;background:#1a1d3a;border:2px solid #ffd24d;border-radius:9px;padding:0 5px 0 2px;color:#ffe08a;font:800 11px/13px "Alegreya Sans",sans-serif;white-space:nowrap}
.bookR .beat .hkbi .pr i{display:inline-block;width:9px;height:9px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff2a8,#e0a52a 70%);border:1.5px solid #6b4a10}
.bookR .beat.hkb{min-height:46px}.bookR .beat.hkb::after{content:'';display:block;clear:both}
body.dead .bookR .beat .hkbi.q{background:radial-gradient(circle at 38% 30%,#3a4a8a,#0e1230 74%)}
body.dead .bookR .beat .hkbi.e{background:radial-gradient(circle at 38% 30%,#8a7a4a,#2a2010 74%)}
body.dead .bookR .beat .hkbi.r{background:radial-gradient(circle at 38% 30%,#7a1a20,#22090d 74%)}
.bookR .spdemo{float:right;position:relative;width:auto;height:auto;padding:0;margin:0 0 10px 20px;overflow:hidden;display:block;border-radius:14px;background:#12152b}
.bookR .spdemo canvas{display:block;width:min(300px,44vw);height:auto}
`;document.head.appendChild(st)})();
/* the beats heroBookMore leaves (quick, big, paid) are told apart by their left border, not their words (which may be translated) */
{const m0=heroBookMore;heroBookMore=function(R,sel,D){m0(R,sel,D);try{hkBookIcons(R,sel,D)}catch(er){console.error(er)}}}
function hkBookIcons(R,sel,D){const I=HK_ICON[sel]||HK_ICON.warden;
  for(const b of R.querySelectorAll('.beat')){const bc=b.style.borderLeftColor||'';let k=null;
    if(/111,\s*168,\s*255|6fa8ff/i.test(bc))k='q';else if(/214,\s*90,\s*74|d65a4a/i.test(bc))k='r';else if(/brass/.test(bc))k='e';if(!k||!I[k]||b.querySelector('.hkbi'))continue;
    const s=document.createElement('span');s.className='hkbi '+k;s.innerHTML=HK_SVG(I[k])+`<span class="hkk" translate="no">${k.toUpperCase()}</span>`+(k==='r'&&D.r?`<span class="pr" translate="no"><i></i><b>${D.r.cost}</b></span>`:'');
    b.classList.add('hkb');b.insertBefore(s,b.firstChild)}}

/* ---------- a spell at work ---------- */
const SPD_W=300,SPD_H=170,SPD_Y=126,SPD_K=.55;
const SPD={
  thorn:{foes:['gnaw','brute','gnaw','bat'],at:2.3,aim:'spot',say:'Held for 3 seconds'},
  gale:{foes:['gnaw','shield','gnaw','bat'],at:2.4,aim:'road',say:'Blown back down the road'},
  hymn:{foes:['gnaw','gnaw','brute','gnaw'],at:2,aim:'none',tower:true,say:'Every tower 40% faster'},
  wrath:{foes:['gnaw','brute','shield','gnaw','bat'],at:2.4,aim:'none',say:'The five toughest struck'},
  arms:{foes:['gnaw','brute','gnaw'],at:1.6,aim:'road',say:'Three militiamen hold the road'},
  hour:{foes:['gnaw','shield','bat','gnaw','brute'],at:1.8,aim:'none',say:'Every enemy at half speed'},
  doom:{foes:['gnaw','brute','gnaw'],at:1.9,aim:'enemy',tower:true,say:'Double damage from everything'},
  phoenix:{foes:['brute','gnaw'],at:2.6,aim:'none',say:'The lost tower rises again'}};
const SPD_T=7.2,SPD_AIM={spot:'Tap a spot',road:'Tap the road',enemy:'Tap an enemy',none:'Tap the spell'};
{const p0=spellPage;spellPage=function(R,id){p0(R,id);spDemoPut(R,id,false)}}
function spDemoPut(R,id){const big=R.querySelector('.spbig');if(!big||!SPD[id]||!UI.live||typeof SPELL_ART==='undefined'||!SPELL_ART[id])return;
  const S={id,u:-1,lt:null},box=document.createElement('div');box.className='big spdemo';
  box.appendChild(UI.live(SPD_H,(c,t)=>spDemo(c,t,S),SPD_W,true));big.replaceWith(box)}
function spdReset(S){const P=SPD[S.id];S.u=0;S.f=[];S.cast=false;S.men=[];S.ar=[];S.txt=[];S.tw=P.tower||S.id==='phoenix'?{x:S.id==='phoenix'?132:40,y:104,cd:.4,hp:1,down:0,rise:1,fire:0}:null;
  S.es=P.foes.map((k,i)=>{const fly=!!(EDEF(k).fly);return{k,fly,x:S.id==='phoenix'?170+i*60:176+i*27,y:fly?SPD_Y-46:SPD_Y+(i%2?4:-3),hp:1,stop:0,push:0,dz:0,hit:0,dead:0,ph:i*1.7,atk:0,mark:0,slow:0,boss:k==='brute'}})}
/* where the spell will land: for an aimed spell, the enemies' place by the time it is cast */
function spdAimAt(S){const P=SPD[S.id],g=S.es.filter(e=>!e.fly&&!e.dead),lead=dt=>e=>e.x-26*dt;const rem=Math.max(0,P.at-S.u);
  if(P.aim==='enemy'){const e=S.es.find(q=>q.boss&&!q.dead)||g[0];return e?{x:lead(rem)(e),y:e.y-EDEF(e.k).h*SPD_K*.5,e}:null}
  if(P.aim==='spot'||P.aim==='road'){if(!g.length)return null;const xs=g.slice(0,3).map(lead(rem));const x=xs.reduce((a,b)=>a+b,0)/xs.length;return{x:S.id==='arms'?x-46:x-8,y:SPD_Y}}
  return{x:24,y:SPD_H-24,btn:true}}
function spDemo(c,t,S){const dt=S.lt==null?0:clamp(t-S.lt,0,.1);S.lt=t;if(S.u<0||S.u>=SPD_T)spdReset(S);else S.u+=dt;
  try{spdStep(S,dt);spdDraw(c,t,S)}catch(er){if(!spDemo.err){spDemo.err=1;console.error(er)}}}
function spdStep(S,dt){const P=SPD[S.id],u=S.u,slow=S.hourT>0?.5:1;
  if(!S.cast&&u>=P.at){S.cast=true;const a=spdAimAt(S);S.aimP=a;spdCast(S,a)}
  for(const f of S.f){f.t+=dt;if(f.e){f.x=f.e.x;f.y=f.e.y}if(f.id==='wrath'&&f.e&&f.t>=f.hitAt&&!f.hitDone){f.hitDone=1;const e=f.e;if(!e.dead){e.hp-=e.boss?.55:e.k==='shield'?.6:1.1;e.hit=.15}}}
  S.f=S.f.filter(f=>f.t<f.dur&&!(f.id==='doom'&&f.e&&f.e.dead));
  if(S.hourT>0)S.hourT-=dt;if(S.hymnT>0)S.hymnT-=dt;
  for(const e of S.es){if(e.dead){e.dead+=dt;continue}if(e.hit>0)e.hit-=dt;if(e.dz>0)e.dz-=dt;if(e.atk>0)e.atk-=dt*2;
    if(e.dot>0&&e.stop>0)e.hp-=e.dot*dt;
    if(e.push>0){const s=Math.min(e.push,dt*200);e.x+=s;e.push-=s;continue}
    if(e.stop>0){e.stop-=dt*slow;continue}
    /* the militia: the first to reach them is held and fights */
    const man=S.men.find(m=>!m.gone&&m.x<e.x+2&&e.x-m.x<26&&!e.fly);if(man){if(e.atk<=0){e.atk=1;man.hp-=.05}if(man.atk<=0){man.atk=1;e.hp-=.07;e.hit=.12}continue}
    const ahead=!e.fly&&S.es.some(o=>o!==e&&!o.dead&&!o.fly&&o.x<e.x&&e.x-o.x<17&&S.men.some(m=>!m.gone&&o.x-m.x<26&&m.x<o.x+2));if(ahead)continue;
    /* the tower on the Phoenix's page is struck by whoever reaches it */
    if(S.id==='phoenix'&&S.tw&&!S.tw.down&&e.k==='brute'&&e.x-S.tw.x<30&&e.x>S.tw.x){if(e.atk<=0){e.atk=1;S.tw.hp-=.5;S.tw.shake=.15}continue}
    e.x-=(e.fly?30:26)*slow*dt;if(e.x<-30){e.x=SPD_W+30;e.hp=1}}
  for(const e of S.es)if(!e.dead&&e.hp<=0){e.dead=.001;e.hp=0}
  for(const m of S.men){if(m.atk>0)m.atk-=dt*2.4;if(m.rise<1)m.rise=Math.min(1,m.rise+dt*2.5);if(m.hp<=0&&!m.gone)m.gone=.001;if(m.gone)m.gone+=dt}
  if(S.men.length&&u>SPD_T-.9)for(const m of S.men)if(!m.gone)m.gone=.001;
  /* a tower that shoots (the hymn, the mark) and the Phoenix's fallen one */
  const T=S.tw;if(T){if(T.shake>0)T.shake-=dt;if(T.fire>0)T.fire=Math.max(0,T.fire-dt*3);
    if(S.id==='phoenix'){if(!T.down&&T.hp<=0){T.down=.001;S.txt.push({s:'Lost',x:T.x,y:T.y-60,t:0})}if(T.down)T.down+=dt;if(T.back!=null){T.back+=dt;T.rise=clamp(T.back/.5,0,1)}}
    else{T.cd-=dt*(S.hymnT>0?1.4:1);if(T.cd<=0){const e=S.es.filter(q=>!q.dead&&q.x<SPD_W-6).sort((a,b)=>a.x-b.x)[0];if(e){T.cd=.85;T.fire=1;S.ar.push({x0:T.x+2,y0:T.y-84*SPD_K*.92,e,t:0,dur:.32})}else T.cd=.2}}}
  for(const a of S.ar){a.t+=dt;if(a.t>=a.dur&&!a.done){a.done=1;const e=a.e;if(!e.dead){const k=e.mark>0?2:1;e.hp-=(e.boss?.11:.2)*k;e.hit=.12;if(k>1)S.txt.push({s:'×2',x:e.x,y:e.y-EDEF(e.k).h*SPD_K-8,t:0,red:1})}
      if(e.dead||e.hp<=0){if(e.mark>0){e.mark=0;const nx=S.es.filter(q=>!q.dead&&q!==e&&q.hp>0).sort((p,q)=>q.hp-p.hp)[0];if(nx){nx.mark=1;S.f.push({id:'doom',e:nx,x:nx.x,y:nx.y,h:EDEF(nx.k).h,dur:SPD_T,t:0})}}}}}
  S.ar=S.ar.filter(a=>!a.done);
  for(const q of S.txt)q.t+=dt;S.txt=S.txt.filter(q=>q.t<1.1)}
function spdCast(S,a){const id=S.id,K=SPD_K,P=SPD[id];if(!a)return;const fx0={t:0,rank:1,seed:.37,dead:!!DEAD};
  if(id==='thorn'){S.f.push({...fx0,id,x:a.x,y:SPD_Y,r:70,dur:3});for(const e of S.es)if(!e.fly&&!e.dead&&Math.abs(e.x-a.x)<70*K+4){e.stop=e.boss?1:3;e.dot=.06}}
  else if(id==='gale'){S.f.push({...fx0,id,x:a.x,y:SPD_Y,r:90,dur:.9,dir:[1,0]});for(const e of S.es)if(!e.dead&&Math.abs(e.x-a.x)<90*K+6){e.push=(e.fly?140:e.boss?30:90)*K;e.stop=0;if(e.fly)e.dz=1}}
  else if(id==='hymn'){S.hymnT=4.6;S.f.push({...fx0,id,x:S.tw.x,y:S.tw.y,top:84,dur:4.6})}
  else if(id==='wrath'){const ts=S.es.filter(e=>!e.dead).sort((p,q)=>(EDEF(q.k).hp||0)-(EDEF(p.k).hp||0)).slice(0,5);
    ts.forEach((e,j)=>S.f.push({...fx0,id,e,x:e.x,y:e.y,h:EDEF(e.k).h,dur:.55,t:-j*.09,hitAt:.1}))}
  else if(id==='arms'){S.f.push({...fx0,id,x:a.x,y:SPD_Y,r:40,dur:.7});S.men=[-13,0,13].map((o,i)=>({x:a.x+o,y:SPD_Y+[-4,3,-1][i],hp:1,atk:0,rise:0,gone:0,i}))}
  else if(id==='hour'){S.hourT=4.4;S.f.push({...fx0,id,screen:true,dur:4.4})}
  else if(id==='doom'){const e=a.e;if(e){e.mark=1;S.f.push({...fx0,id,e,x:e.x,y:e.y,h:EDEF(e.k).h,dur:SPD_T})}}
  else if(id==='phoenix'){const T=S.tw;if(T&&T.down){T.back=-.5;T.hp=.5;S.f.push({...fx0,id,x:T.x,y:T.y,top:TOWERS.bastion.top[1],dur:1.8})}}
  S.say={s:P.say,t:0}}
/* ---------- drawing ---------- */
const SPD_PIC=new Map();
function spdPic(key,w,h,ox,oy,fn){let p=SPD_PIC.get(key);if(!p){const cv=document.createElement('canvas');cv.width=w*2;cv.height=h*2;const x=cv.getContext('2d');x.setTransform(2,0,0,2,ox*2,oy*2);try{fn(x)}catch(er){}p={cv,w,h,ox,oy};SPD_PIC.set(key,p)}return p}
function spdDraw(c,t,S){const W=SPD_W,H=SPD_H,Y=SPD_Y,K=SPD_K,P=SPD[S.id],D=!!DEAD;
  /* the ground and the road */
  const g=c.createLinearGradient(0,0,0,H);if(D){g.addColorStop(0,'#2b2131');g.addColorStop(1,'#160f18')}else{g.addColorStop(0,'#86bf6c');g.addColorStop(1,'#5c9448')}c.fillStyle=g;c.fillRect(0,0,W,H);
  c.fillStyle=D?'rgba(255,255,255,.04)':'rgba(255,255,255,.08)';for(let i=0;i<14;i++){const x=(i*71.3)%W,y=12+((i*37.7)%84);c.beginPath();c.ellipse(x,y,9,3,0,0,TAU);c.fill()}
  c.fillStyle=D?'#3d3038':'#c9a46f';c.fillRect(0,Y-16,W,34);c.fillStyle=D?'rgba(0,0,0,.25)':'rgba(120,84,44,.35)';c.fillRect(0,Y-16,W,3);c.fillRect(0,Y+15,W,3);
  c.fillStyle=D?'rgba(255,255,255,.05)':'rgba(255,240,210,.25)';for(let i=0;i<9;i++){c.beginPath();c.ellipse((i*41+13)%W,Y-6+(i%3)*7,5,1.6,0,0,TAU);c.fill()}
  const lay=(layer)=>{for(const f of S.f){if(f.t<0||!!f.screen!==(layer==='screen'))continue;const A=SPELL_ART[f.id];if(!A)continue;f.dead=D;c.save();try{if(layer==='screen'){const v0=VW;VW=W*720/H;try{c.scale(H/720,H/720);A(c,f,layer)}finally{VW=v0}}else{c.translate(f.x,f.y);c.scale(K,K);A(c,f,layer)}}catch(er){}c.restore()}};
  lay('ground');
  /* the tower */
  const T=S.tw;if(T){c.save();c.translate(T.x+(T.shake>0?Math.sin(t*90)*1.5:0),T.y);
    if(S.id==='phoenix'&&T.down&&!(T.back>0)){c.scale(K*1.5,K*1.5);drawRubble(c,Math.min(1,T.down*3));c.globalAlpha=1}
    else{const ty=S.id==='phoenix'?'bastion':'roost',l=S.id==='phoenix'?2:1,top=TOWERS[ty].top[l-1];if(S.id==='phoenix'&&T.back>0){const r=ease.back?ease.back(T.rise):T.rise;c.scale(1,Math.max(.02,r))}
      if(T.fire>.6&&ty==='roost'){c.scale(K,K);drawTower(c,ty,l,{t,fire:T.fire,aim:-.3,tilt:0,br:'a',a:0})}
      else{const p=spdPic(ty+l+(D?'d':''),130,top*K+40,65,top*K+22,x=>{x.scale(K,K);drawTower(x,ty,l,{t:0,fire:0,aim:-.3,tilt:0,br:'a',a:0})});c.drawImage(p.cv,-p.ox,-p.oy,p.w,p.h)}}
    c.restore();
    if(S.id==='phoenix'&&(!T.down||T.back>0)&&T.hp<1){c.fillStyle='#0f1227';rr(c,T.x-14,T.y-64,28,4.5,2);c.fill();c.fillStyle='#8fcf7a';rr(c,T.x-14,T.y-64,28*Math.max(0,T.hp),4.5,2);c.fill()}}
  /* the militia */
  const ART=D?DTROOP_ART:TROOP_ART;
  for(const m of S.men){const a=m.gone?Math.max(0,1-m.gone/.5):1;if(a<=0)continue;c.save();c.globalAlpha=a;c.translate(m.x,m.y);c.fillStyle='rgba(20,20,45,.3)';ell(c,0,1,6,2.2);c.fill();
    const r=ease.back?ease.back(m.rise):m.rise;c.scale(.5,.5*Math.max(.05,r));try{ART.levy(c,0,m.atk>0?1-m.atk:0,t+m.i,null)}catch(er){}c.restore();
    if(m.hp<1&&!m.gone){c.fillStyle='#0f1227';rr(c,m.x-7,m.y-26,14,3,1.5);c.fill();c.fillStyle='#8fcf7a';rr(c,m.x-7,m.y-26,14*Math.max(0,m.hp),3,1.5);c.fill()}}
  /* the enemies, nearest last */
  const EA=D?ZOMBIE_ART:ENEMY_ART,slow=S.hourT>0?.5:1;
  for(const e of S.es.slice().sort((a,b)=>a.y-b.y)){const fa=e.dead?Math.max(0,1-e.dead/.6):1;if(fa<=0)continue;const h=EDEF(e.k).h,s=ES*K*(e.boss?1:1);c.save();c.translate(e.x,e.y);
    if(!e.fly){c.fillStyle='rgba(20,20,45,.3)';ell(c,0,1,e.boss?9:6,2.6);c.fill()}else{c.fillStyle='rgba(20,20,45,.18)';ell(c,0,46,6,2);c.fill()}
    if(e.dead){c.globalAlpha=fa;c.rotate(-.9*(1-fa))}
    c.scale(-s,s);const walking=!e.stop&&!e.push&&!e.dead&&!e.atk;SPR_ON=true;try{EA[e.k](c,walking?S.u*5*slow+e.ph:0,e.atk>0?1-e.atk:0,t*slow,{tint:e.stop>0?'#9ccf8a':'#6f9d4e'})}catch(er){}finally{SPR_ON=false}
    if(e.hit>0){c.globalAlpha=.55*fa;c.fillStyle='#fff';c.beginPath();c.arc(0,-h*.42,h*.3,0,TAU);c.fill()}c.restore();
    if(e.dz>0)for(let i=0;i<3;i++){const a=t*6+i*TAU/3;c.fillStyle='#ffe14d';c.beginPath();c.arc(e.x+Math.cos(a)*8,e.y-h*K-8+Math.sin(a)*3,2,0,TAU);c.fill()}
    if(e.hp<1&&!e.dead){const by=e.y-h*K*ES*.92-6;c.fillStyle='#0f1227';rr(c,e.x-9,by,18,3.5,1.5);c.fill();c.fillStyle=e.mark?'#ff6a7a':'#8fcf7a';rr(c,e.x-9,by,18*Math.max(0,e.hp),3.5,1.5);c.fill()}}
  /* arrows */
  for(const a of S.ar){const u=clamp(a.t/a.dur,0,1),e=a.e,x1=e.x,y1=e.y-EDEF(e.k).h*K*.55,x=lerp(a.x0,x1,u),y=lerp(a.y0,y1,u)-Math.sin(u*Math.PI)*8;c.save();c.translate(x,y);c.rotate(Math.atan2(y1-a.y0,x1-a.x0));c.scale(.6,.6);try{SHOT_ART.arrow(c,{k:'arrow',t:a.t},D)}catch(er){}c.restore()}
  lay('air');
  lay('screen');
  /* the spell's own button, bottom left, as in battle */
  spdButton(c,S.id,24,H-24,S.cast&&S.u-P.at<.25?1:0);
  /* the finger (or the spell's button) as the spell is aimed */
  const lead=P.at-S.u;if(lead<.9&&lead>-.35){const a=S.cast?S.aimP:spdAimAt(S);if(a){const k=clamp((.9-lead)/.6,0,1),press=lead<.15&&lead>-.2;
      if(a.btn){c.strokeStyle=`rgba(255,240,190,${.9*(1-Math.max(0,-lead)/.35)})`;c.lineWidth=3;c.beginPath();c.arc(a.x,a.y,20+(press?(.15-lead)*40:0),0,TAU);c.stroke()}
      else{c.strokeStyle=`rgba(255,240,190,${.9*k})`;c.lineWidth=2;c.setLineDash([5,4]);c.lineDashOffset=-t*20;c.beginPath();c.ellipse(a.x,a.y,P.aim==='enemy'?14:30,P.aim==='enemy'?14:13,0,0,TAU);c.stroke();c.setLineDash([])}
      const fx=a.x+18*(1-k)+(press?0:4),fy=a.y+28*(1-k)+(press?2:6);spdFinger(c,fx,fy,press)}}
  /* the words: how it is aimed, then what it does */
  c.textAlign='center';c.font='800 13px "Alegreya Sans","PingFang SC","Microsoft YaHei","Noto Sans SC",sans-serif';c.lineWidth=3.5;c.strokeStyle='#161a31';
  const say=S.cast&&S.say?S.say.s:lead<1.4?SPD_AIM[P.aim]:null,sa=S.cast?clamp((S.u-P.at)/.3,0,1)*clamp((SPD_T-.2-S.u)/.4,0,1):clamp((1.4-lead)/.3,0,1);
  if(say&&sa>0){c.globalAlpha=sa;c.fillStyle=S.cast?'#ffe08a':'#f7edd3';c.strokeText(say,W/2,20);c.fillText(say,W/2,20);c.globalAlpha=1}
  c.font='800 12px "Alegreya Sans",sans-serif';for(const q of S.txt){c.globalAlpha=1-q.t/1.1;c.fillStyle=q.red?'#ff8a9a':'#ffe08a';c.strokeText(q.s,q.x,q.y-q.t*14);c.fillText(q.s,q.x,q.y-q.t*14)}c.globalAlpha=1}
/* the spell's round button drawn on the canvas (its picture is the battle button's SVG, made into an image once) */
const SPD_ICO={};
function spdButton(c,id,x,y,flash){const bg=SPELL_BG[id]||['#ddd','#555'],r=17;let im=SPD_ICO[id];if(!im&&SPELL_ICON[id]){im=SPD_ICO[id]=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(SPELL_ICON[id].replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '))}
  c.save();const g=c.createRadialGradient(x-r*.2,y-r*.4,2,x,y,r);g.addColorStop(0,bg[0]);g.addColorStop(.75,bg[1]);g.addColorStop(1,bg[1]);c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
  c.lineWidth=2.5;c.strokeStyle=flash?'#fff':'#c9a24a';c.stroke();c.lineWidth=1.5;c.strokeStyle='rgba(0,0,0,.35)';c.beginPath();c.arc(x,y,r-2.5,0,TAU);c.stroke();
  if(im&&im.complete&&im.naturalWidth)c.drawImage(im,x-r*.62,y-r*.62,r*1.24,r*1.24);if(flash){c.globalCompositeOperation='lighter';glow(c,x,y,r*1.8,'255,240,190',.6)}c.restore()}
function spdFinger(c,x,y,press){c.save();c.translate(x,y);c.rotate(-.5);c.scale(press?.92:1,press?.92:1);c.fillStyle='#f6dcc4';c.strokeStyle=OUT;c.lineWidth=1.6;
  c.beginPath();c.moveTo(-3.2,0);c.lineTo(-3.2,-14);c.arc(0,-14,3.2,Math.PI,0);c.lineTo(3.2,-2);c.quadraticCurveTo(9,-3,9,4);c.lineTo(8,12);c.quadraticCurveTo(0,16,-7,11);c.quadraticCurveTo(-9,5,-3.2,0);c.closePath();c.fill();c.stroke();
  if(press){c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=1.6;for(const a of[-2.4,-1.6,-.8]){c.beginPath();c.moveTo(Math.cos(a)*7,-16+Math.sin(a)*7);c.lineTo(Math.cos(a)*11,-16+Math.sin(a)*11);c.stroke()}}c.restore()}

Lang.add(String.raw`
Tap a spot
点一处地面

Tap the road
点在道路上

Tap an enemy
点一个敌人

Tap the spell
点法术按钮

Held for 3 seconds
被定住 3 秒

Blown back down the road
被吹回来路

Every tower 40% faster
所有防御塔射速提升 40%

The five toughest struck
劈中最强壮的五个

Three militiamen hold the road
三名民兵挡住道路

Every enemy at half speed
所有敌人速度减半

Double damage from everything
受到的所有伤害翻倍

The lost tower rises again
失去的防御塔重新立起

Lost
失守
`);
