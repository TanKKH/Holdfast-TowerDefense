/* ================= War Room rank chips, and the gate between the worlds =================
   chips with no picture get even padding and centred text. Switching world on the title closes a copy of the launch gate (#boot, head.html),
   sets up the other world's title behind it, then opens it. The copy is taken here, before 05-ui.js removes the launch gate. Reduced motion: plain UI.go */
const WGATE={tpl:null,busy:false};
{const b=document.getElementById('boot');if(b)WGATE.tpl=b.cloneNode(true)}
function worldGate(){if(WGATE.busy)return;const flip=()=>{Save.data.world=deadWorld()?0:1;Save.store()};
  if(!WGATE.tpl||REDUCED||document.getElementById('boot')){flip();UI.go(UI.title);return}
  WGATE.busy=true;const toDead=!deadWorld(),b=WGATE.tpl.cloneNode(true),t0=performance.now();
  document.documentElement.classList.toggle('bdead',toDead);b.classList.add('again');document.body.appendChild(b);setTimeout(()=>SFX.door(),380);
  const done=()=>{b.remove();WGATE.busy=false};
  const open=()=>{const fs=b.querySelectorAll('.bb i');if(fs.length){const m=getComputedStyle(fs[0]).transform;for(const f of fs){f.style.animation='none';f.animate([{transform:m},{transform:'none'}],{duration:340,easing:'cubic-bezier(.3,.7,.3,1)',fill:'forwards'})}}
    setTimeout(()=>{b.classList.add('open');SFX.door();cv.classList.remove('enter');void cv.offsetWidth;cv.classList.add('enter');setTimeout(done,800)},400)};
  setTimeout(()=>{try{flip();UI.title()}catch(e){console.error(e)}
    const tick=()=>{const t=performance.now()-t0;if(t>1800&&(Music.ready()||t>5000))open();else setTimeout(tick,60)};tick()},1000)}
queueMicrotask(()=>{const w=$('bWorld');if(w)w.onclick=()=>{SFX.unlock();SFX.click();worldGate()}});
{const st=document.createElement('style');st.textContent=`
.wchip:not(:has(canvas)){padding:0 16px;justify-content:center;min-width:58px}
.wchip:not(:has(canvas)) span{text-align:center}
#boot.again .bz,#boot.again .bs{display:none}
#boot.again .bc{animation:bootOn .22s ease .62s both}`;document.head.appendChild(st)}
