/* ================= language =================
   Game text stays English in the code. In Chinese each line is swapped for its table entry (0491 and the other *-zh parts) as it reaches the screen:
   a MutationObserver watches text nodes and the title / aria-label attributes, and the canvas text calls are wrapped. Game logic never knows which
   language is showing; a line with no entry stays English (Lang.missing() lists those).
   Lookup order:
     1. the whole line;
     2. every number replaced by # ("Wave 3 of 8" finds "Wave # of #"), the numbers put back after;
     3. patterns: {} in an entry's English matches any words ("Sell {}"), which are translated in turn;
     4. the line in lower case;
     5. dead-world names turned back into living ones ("Bonehold" to "Ironhold"), translated, then the dead names put back in Chinese;
     6. "Name: the rest", the line without its final punctuation, the line cut at its commas;
     7. sentence by sentence: the longest run of sentences that has an entry, then the next.
   Elements with translate="no" (the game's name, the language buttons) are left alone. */
const Lang=(()=>{
  let cur='en',obs=null,deadRe=null,deadZh=null;
  const X=new Map(),XN=new Map(),XL=new Map(),PAT=[],memo=new Map(),miss=new Set();
  const LAT=/[A-Za-z]/,NUM=/\d+(?:\.\d+)?/g,PUN={'.':'。','!':'！','?':'？',':':'：',',':'，',';':'；'},ATTRS=['title','aria-label'];
  const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');

  /* one entry. Numbers in the English map to the same numbers in the Chinese, so an entry keeps matching when a game number changes */
  function define(k,v){k=k.replace(/\s+/g,' ').trim();v=v.trim();if(!k)return;
    if(!/\d|\{\}/.test(k)){X.set(k,v);const l=k.toLowerCase();if(!XL.has(l))XL.set(l,v);return}
    const kinds=[],nums=[],used=[];let tp=0;
    const nk=k.replace(/\{\}|\d+(?:\.\d+)?/g,m=>{if(m==='{}'){kinds.push('t');nums.push(null);return'{}'}kinds.push('n');nums.push(m);return'#'});
    const nv=v.replace(/\{\d\}|\{\}|\d+(?:\.\d+)?/g,m=>{if(m==='{}'){while(tp<kinds.length&&kinds[tp]!=='t')tp++;return tp<kinds.length?'{'+(++tp)+'}':m}if(m[0]==='{')return m;
      let j=nums.findIndex((n,i)=>n===m&&!used[i]);if(j<0)j=nums.indexOf(m);if(j<0)return m;used[j]=1;return'{'+(j+1)+'}'});
    if(kinds.includes('t'))PAT.push({re:new RegExp('^'+esc(nk).replace(/#/g,'(\\d+(?:\\.\\d+)?)').replace(/\\\{\\\}/g,'(.+?)')+'$'),zh:nv,kinds});else XN.set(nk,nv)}
  /* the table: blocks of two lines, English then Chinese, with a blank line between. A line starting ;; is a note */
  function add(src){for(const blk of src.split(/\r?\n[ \t]*\r?\n/)){const ln=blk.split(/\r?\n/).map(s=>s.trim()).filter(s=>s&&!s.startsWith(';;'));if(ln.length>=2)define(ln[0],ln.slice(1).join(''))}memo.clear();deadRe=null}

  function look(s){let z=X.get(s);if(z!==undefined)return z;
    if(/\d/.test(s)){const n=s.match(NUM);z=XN.get(s.replace(NUM,'#'));if(z!==undefined)return z.replace(/\{(\d)\}/g,(_,i)=>n[i-1])}
    for(const p of PAT){const m=p.re.exec(s);if(!m)continue;let bad=false;const r=p.zh.replace(/\{(\d)\}/g,(_,i)=>{if(p.kinds[i-1]==='n')return m[i];const c=whole(m[i]);if(c===undefined){bad=true;return''}return c});if(!bad)return r}
    return XL.get(s.toLowerCase())}
  function deadSetup(){const D=typeof DWORDS!=='undefined'?DWORDS:[];deadRe=new RegExp(D.map(w=>esc(w[1])).sort((a,b)=>b.length-a.length).join('|')||'$^');
    const seen={};deadZh=[];for(const w of D){const a=X.get(w[0]),b=X.get(w[1]);if(a&&b&&a!==b&&!seen[a]){seen[a]=1;deadZh.push([a,b])}}deadZh.sort((p,q)=>q[0].length-p[0].length)}
  function one(s){let z=look(s);if(z!==undefined)return z;if(!deadRe)deadSetup();
    if(deadRe.test(s)){let l=s;for(const w of DWORDS)l=l.split(w[1]).join(w[0]);if(l!==s){z=look(l);if(z!==undefined){for(const p of deadZh)z=z.split(p[0]).join(p[1]);return z}}}}
  const ok=s=>!LAT.test(s);
  function phrase(s){let z=one(s);if(z!==undefined)return z;
    let m=/^([^:.!?]{1,48}): (.+)$/.exec(s);if(m){const a=one(m[1]);if(a!==undefined){const b=whole(m[2]);if(b!==undefined)return a+'：'+b}}
    m=/^(.*?)([.!?:,;]+)$/.exec(s);if(m&&m[1]){z=one(m[1]);if(z!==undefined)return z+m[2].replace(/./g,c=>PUN[c]||c)}
    const ps=s.split(', ');if(ps.length>1){const zs=ps.map(q=>ok(q)?q:phrase(q));if(zs.every(q=>q!==undefined))return zs.join('，')}}
  /* a line of one or more sentences: [the line in Chinese, the pieces that had no entry or null] */
  function lines(core){let z=phrase(core);if(z!==undefined)return[z,null];
    const ps=(core.match(/.+?(?:[.!?…](?=\s|$)|[。！？；]|$)\s*/g)||[core]).map(p=>p.trim()).filter(Boolean),n=ps.length;if(n<2)return[core,[core]];
    const bad=[];z='';let i=0;while(i<n){let r,j=n-1;for(;j>=i;j--){if(!i&&j===n-1)continue;const seg=ps.slice(i,j+1).join(' ');r=ok(seg)?seg:phrase(seg);if(r!==undefined)break}
      if(r===undefined){bad.push(ps[i]);z+=(LAT.test(z.slice(-1))?' ':'')+ps[i]+' ';i++}else{z+=r;i=j+1}}
    return[z.trim(),bad.length?bad:null]}
  const whole=s=>{if(ok(s))return s;const r=lines(s);return r[1]?undefined:r[0]};
  /* any text at all: returns it in the language showing */
  function t(s){if(cur==='en'||typeof s!=='string'||!LAT.test(s))return s;
    const hit=memo.get(s);if(hit!==undefined)return hit;
    const m=/^(\s*)([\s\S]*?)(\s*)$/.exec(s),q=lines(m[2].replace(/\s+/g,' '));if(q[1])for(const x of q[1])if(miss.size<4000)miss.add(x);
    const r=m[1]+q[0]+m[3];if(!/\d/.test(s)){if(memo.size>3000)memo.clear();memo.set(s,r)}return r}

  /* ----- the page ----- */
  const skip=p=>!p||p.nodeName==='SCRIPT'||p.nodeName==='STYLE'||(p.closest&&p.closest('[translate=no]'));
  function doText(n){const d=n.data;if(d===n._zh||!LAT.test(d)||skip(n.parentNode))return;const z=t(d);if(z!==d){n._en=d;n._zh=z;n.data=z}}
  function doAttr(e,a){const v=e.getAttribute(a);if(v==null||!LAT.test(v)||(e._zhA&&e._zhA[a]===v)||skip(e))return;const z=t(v);if(z!==v){(e._enA||(e._enA={}))[a]=v;(e._zhA||(e._zhA={}))[a]=z;e.setAttribute(a,z)}}
  function doTree(root){if(root.nodeType===3){doText(root);return}if(root.nodeType!==1||root.nodeName==='SCRIPT'||root.nodeName==='STYLE')return;
    const w=document.createTreeWalker(root,5);let n=root;while(n){if(n.nodeType===3)doText(n);else if(n.nodeName!=='SCRIPT')for(const a of ATTRS)if(n.hasAttribute(a))doAttr(n,a);n=w.nextNode()}}
  /* put every line back the way the game wrote it */
  function undo(){const w=document.createTreeWalker(document.body,5);let n;while((n=w.nextNode())){if(n.nodeType===3){if(n._en!=null){if(n.data===n._zh)n.data=n._en;n._en=n._zh=null}}
      else if(n._enA){for(const a in n._enA)if(n.getAttribute(a)===n._zhA[a])n.setAttribute(a,n._enA[a]);n._enA=n._zhA=null}}}
  function watch(){if(obs)return;obs=new MutationObserver(recs=>{for(const r of recs){if(r.type==='characterData')doText(r.target);else if(r.type==='attributes')doAttr(r.target,r.attributeName);else for(const n of r.addedNodes)doTree(n)}obs.takeRecords()});
    obs.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTRS})}
  function set(l){l=l==='zh'?'zh':'en';if(obs){obs.disconnect();obs=null}undo();cur=l;memo.clear();
    document.documentElement.lang=l==='zh'?'zh-Hans':'en';document.body.classList.toggle('zh',l==='zh');
    if(l==='zh'){if(!document.getElementById('zhFont')){const k=document.createElement('link');k.id='zhFont';k.rel='stylesheet';k.href='https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@700;900&display=swap';document.head.appendChild(k)}
      doTree(document.body);watch()}}
  /* the canvas: floating words over the battle, the speech bubbles, Gorrath's bar */
  for(const k of['fillText','strokeText','measureText']){const f=CanvasRenderingContext2D.prototype[k];CanvasRenderingContext2D.prototype[k]=function(s,...a){return f.call(this,cur==='en'?s:t(String(s)),...a)}}
  return{t,add,set,get cur(){return cur},guess:()=>/^zh\b/i.test(navigator.language||'')?'zh':'en',missing:()=>[...miss],clearMissing(){miss.clear()},size:()=>X.size+XN.size+PAT.length}
})();
const LT=s=>Lang.t(s);
